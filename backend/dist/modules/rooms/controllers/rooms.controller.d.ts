import { RoomsService } from '../services/rooms.service';
import { CreateRoomDto, UpdateTaskDto } from '../dtos/room.dto';
export declare class RoomsController {
    private roomsService;
    constructor(roomsService: RoomsService);
    create(createRoomDto: CreateRoomDto, req: any): Promise<import("../entities/room.entity").Room>;
    findById(id: string): Promise<import("../entities/room.entity").Room>;
    updateTask(id: string, updateTaskDto: UpdateTaskDto, req: any): Promise<import("../entities/room.entity").Room>;
    delete(id: string, req: any): Promise<void>;
}
