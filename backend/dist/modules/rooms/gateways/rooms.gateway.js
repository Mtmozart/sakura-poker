"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RoomsGateway = void 0;
const websockets_1 = require("@nestjs/websockets");
const socket_io_1 = require("socket.io");
const jwt_1 = require("@nestjs/jwt");
const rooms_service_1 = require("../services/rooms.service");
let RoomsGateway = class RoomsGateway {
    constructor(jwtService, roomsService) {
        this.jwtService = jwtService;
        this.roomsService = roomsService;
    }
    async handleConnection(client) {
        try {
            const token = client.handshake.auth?.token || client.handshake.headers?.authorization;
            if (!token) {
                return;
            }
            const payload = await this.jwtService.verifyAsync(token, {
                secret: process.env.JWT_SECRET,
            });
            client.data.user = payload;
        }
        catch (e) {
        }
    }
    handleDisconnect(client) {
    }
    async handleJoinRoom(data, client) {
        const room = await this.roomsService.findById(data.roomId);
        client.join(data.roomId);
        const participant = {
            id: client.data.user?.sub || Math.random().toString(36).substr(2, 9),
            displayName: data.displayName || client.data.user?.displayName || 'Anonymous',
            isHost: room.hostId === client.data.user?.sub,
            hasVoted: !!room.votes[client.data.user?.sub],
        };
        this.server.to(data.roomId).emit('participant-join', { user: participant });
        client.emit('room-updated', {
            participants: room.participants,
            votes: room.revealed ? room.votes : this.maskVotes(room.votes),
            revealed: room.revealed,
            task: room.task,
        });
    }
    async handleCastVote(data, client) {
        const userId = client.data.user?.sub || client.id;
        const room = await this.roomsService.findById(data.roomId);
        room.votes[userId] = data.value;
        this.server.to(data.roomId).emit('vote-cast', { userId });
    }
    async handleRevealVotes(data, client) {
        const room = await this.roomsService.findById(data.roomId);
        if (room.hostId !== client.data.user?.sub)
            return;
        room.revealed = true;
        this.server.to(data.roomId).emit('votes-revealed', { votes: room.votes });
    }
    handleReact(data, client) {
        this.server.to(data.roomId).emit('reaction', {
            userId: client.data.user?.sub || client.id,
            emoji: data.emoji
        });
    }
    maskVotes(votes) {
        const masked = {};
        for (const userId in votes) {
            masked[userId] = !!votes[userId];
        }
        return masked;
    }
};
exports.RoomsGateway = RoomsGateway;
__decorate([
    (0, websockets_1.WebSocketServer)(),
    __metadata("design:type", socket_io_1.Server)
], RoomsGateway.prototype, "server", void 0);
__decorate([
    (0, websockets_1.SubscribeMessage)('join-room'),
    __param(0, (0, websockets_1.MessageBody)()),
    __param(1, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, socket_io_1.Socket]),
    __metadata("design:returntype", Promise)
], RoomsGateway.prototype, "handleJoinRoom", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('cast-vote'),
    __param(0, (0, websockets_1.MessageBody)()),
    __param(1, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, socket_io_1.Socket]),
    __metadata("design:returntype", Promise)
], RoomsGateway.prototype, "handleCastVote", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('reveal-votes'),
    __param(0, (0, websockets_1.MessageBody)()),
    __param(1, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, socket_io_1.Socket]),
    __metadata("design:returntype", Promise)
], RoomsGateway.prototype, "handleRevealVotes", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('react'),
    __param(0, (0, websockets_1.MessageBody)()),
    __param(1, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, socket_io_1.Socket]),
    __metadata("design:returntype", void 0)
], RoomsGateway.prototype, "handleReact", null);
exports.RoomsGateway = RoomsGateway = __decorate([
    (0, websockets_1.WebSocketGateway)({
        cors: {
            origin: '*',
            credentials: true,
        },
    }),
    __metadata("design:paramtypes", [jwt_1.JwtService,
        rooms_service_1.RoomsService])
], RoomsGateway);
//# sourceMappingURL=rooms.gateway.js.map