import {
  WebSocketGateway,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { RoomsService } from '../services/rooms.service';
import { UseFilters } from '@nestjs/common';
import { WsExceptionsFilter } from '../../../common/filters/ws-exceptions.filter';

@WebSocketGateway({
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    credentials: true,
  },
})
@UseFilters(new WsExceptionsFilter())
export class RoomsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  constructor(
    private jwtService: JwtService,
    private roomsService: RoomsService,
  ) {}

  async handleConnection(client: Socket) {
    try {
      let token = client.handshake.auth?.token || client.handshake.headers?.authorization;

      if (!token && client.handshake.headers.cookie) {
        const cookies = client.handshake.headers.cookie.split(';').reduce((acc, cookie) => {
          const [name, value] = cookie.trim().split('=');
          acc[name] = value;
          return acc;
        }, {} as any);
        token = cookies['access_token'];
      }

      if (!token) return;

      const payload = await this.jwtService.verifyAsync(token, {
        secret: process.env.JWT_SECRET,
      });
      client.data.user = payload;
    } catch (e) {
      // Token invalid
    }
  }

  handleDisconnect(client: Socket) {
    // We could implement participant removal here if we tracked which room they were in
  }

  @SubscribeMessage('join-room')
  async handleJoinRoom(
    @MessageBody() data: { roomId: string; displayName?: string },
    @ConnectedSocket() client: Socket,
  ) {
    const userId = client.data.user?.sub || client.id;
    const roomBefore = await this.roomsService.findById(data.roomId);

    const participant = {
      id: userId,
      displayName: data.displayName || client.data.user?.displayName || `User-${userId.toString().slice(0, 4)}`,
      isHost: roomBefore.hostId === client.data.user?.sub,
      hasVoted: !!roomBefore.votes[userId],
    };

    const room = await this.roomsService.addParticipant(data.roomId, participant);
    client.join(data.roomId);

    // Broadcast update to everyone in the room
    this.server.to(data.roomId).emit('room-updated', {
      participants: room.participants,
      votes: room.revealed ? room.votes : this.maskVotes(room.votes),
      revealed: room.revealed,
      task: room.task,
      name: room.name,
      hostId: room.hostId,
    });
  }

  @SubscribeMessage('cast-vote')
  async handleCastVote(
    @MessageBody() data: { roomId: string; value: string },
    @ConnectedSocket() client: Socket,
  ) {
    const userId = client.data.user?.sub || client.id;
    const room = await this.roomsService.castVote(data.roomId, userId.toString(), data.value);
    
    // Broadcast that someone voted (but not the value)
    this.server.to(data.roomId).emit('vote-cast', { userId });
    
    // If revealed, broadcast everything
    if (room.revealed) {
      this.server.to(data.roomId).emit('votes-revealed', { votes: room.votes });
    }
  }

  @SubscribeMessage('reveal-votes')
  async handleRevealVotes(
    @MessageBody() data: { roomId: string },
    @ConnectedSocket() client: Socket,
  ) {
    if (!client.data.user) return;
    const room = await this.roomsService.revealVotes(data.roomId, client.data.user.sub);
    
    this.server.to(data.roomId).emit('votes-revealed', { votes: room.votes });
    this.server.to(data.roomId).emit('room-updated', {
      participants: room.participants,
      votes: room.votes,
      revealed: true,
      task: room.task,
      name: room.name,
      hostId: room.hostId,
    });
  }

  @SubscribeMessage('react')
  handleReact(
    @MessageBody() data: { roomId: string; emoji: string },
    @ConnectedSocket() client: Socket,
  ) {
    this.server.to(data.roomId).emit('reaction', { 
      userId: client.data.user?.sub || client.id, 
      emoji: data.emoji 
    });
  }

  private maskVotes(votes: Record<string, string | null>) {
    const masked: Record<string, boolean> = {};
    if (!votes) return masked;
    for (const userId in votes) {
      masked[userId] = !!votes[userId];
    }
    return masked;
  }
}
