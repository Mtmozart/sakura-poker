import { Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { Room } from '../entities/room.entity';
import { CreateRoomDto, UpdateTaskDto } from '../dtos/room.dto';

@Injectable()
export class RoomsService {
  constructor(
    @InjectRepository(Room)
    private roomsRepository: Repository<Room>,
  ) {}

  async create(createRoomDto: CreateRoomDto, hostId: number): Promise<Room> {
    const room = this.roomsRepository.create({
      id: uuidv4(),
      name: createRoomDto.name,
      hostId,
      participants: [],
      votes: {},
      revealed: false,
    });

    return this.roomsRepository.save(room);
  }

  async findById(id: string): Promise<Room> {
    const room = await this.roomsRepository.findOne({
      where: { id },
      relations: ['host'],
    });

    if (!room) {
      throw new NotFoundException('Room not found');
    }

    return room;
  }

  async updateTask(id: string, updateTaskDto: UpdateTaskDto, userId: number): Promise<Room> {
    const room = await this.findById(id);

    if (room.hostId !== userId) {
      throw new UnauthorizedException('Only the host can update the task');
    }

    room.task = updateTaskDto;
    room.revealed = false;
    room.votes = {};

    return this.roomsRepository.save(room);
  }

  async addParticipant(id: string, participant: any): Promise<Room> {
    const room = await this.findById(id);
    const pId = participant.id.toString();
    const normalizedParticipant = { ...participant, id: pId };
    
    if (!room.participants) room.participants = [];
    
    const existingIndex = room.participants.findIndex(p => p.id.toString() === pId);
    
    if (existingIndex > -1) {
      room.participants[existingIndex] = { ...room.participants[existingIndex], ...normalizedParticipant };
    } else {
      room.participants.push(normalizedParticipant);
    }
    
    return this.roomsRepository.save(room);
  }

  async removeParticipant(id: string, userId: string): Promise<Room> {
    const room = await this.findById(id);
    const sUserId = userId.toString();
    room.participants = room.participants.filter(p => p.id.toString() !== sUserId);
    return this.roomsRepository.save(room);
  }

  async castVote(id: string, userId: string, value: string): Promise<Room> {
    const room = await this.findById(id);
    if (!room.votes) room.votes = {};
    room.votes[userId.toString()] = value;
    return this.roomsRepository.save(room);
  }

  async revealVotes(id: string, userId: number): Promise<Room> {
    const room = await this.findById(id);
    if (room.hostId !== userId) {
      throw new UnauthorizedException('Only the host can reveal votes');
    }
    room.revealed = true;
    return this.roomsRepository.save(room);
  }

  async delete(id: string, userId: number): Promise<void> {
    const room = await this.findById(id);

    if (room.hostId !== userId) {
      throw new UnauthorizedException('Only the host can end the session');
    }

    await this.roomsRepository.remove(room);
  }
}
