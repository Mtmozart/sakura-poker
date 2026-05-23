import { Repository } from 'typeorm';
import { Room } from '../entities/room.entity';
import { CreateRoomDto, UpdateTaskDto } from '../dtos/room.dto';
export declare class RoomsService {
    private roomsRepository;
    constructor(roomsRepository: Repository<Room>);
    create(createRoomDto: CreateRoomDto, hostId: number): Promise<Room>;
    findById(id: string): Promise<Room>;
    updateTask(id: string, updateTaskDto: UpdateTaskDto, userId: number): Promise<Room>;
    delete(id: string, userId: number): Promise<void>;
}
