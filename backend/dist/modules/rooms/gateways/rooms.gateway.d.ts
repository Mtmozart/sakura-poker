import { OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { RoomsService } from '../services/rooms.service';
export declare class RoomsGateway implements OnGatewayConnection, OnGatewayDisconnect {
    private jwtService;
    private roomsService;
    server: Server;
    constructor(jwtService: JwtService, roomsService: RoomsService);
    handleConnection(client: Socket): Promise<void>;
    handleDisconnect(client: Socket): void;
    handleJoinRoom(data: {
        roomId: string;
        displayName?: string;
    }, client: Socket): Promise<void>;
    handleCastVote(data: {
        roomId: string;
        value: string;
    }, client: Socket): Promise<void>;
    handleRevealVotes(data: {
        roomId: string;
    }, client: Socket): Promise<void>;
    handleReact(data: {
        roomId: string;
        emoji: string;
    }, client: Socket): void;
    private maskVotes;
}
