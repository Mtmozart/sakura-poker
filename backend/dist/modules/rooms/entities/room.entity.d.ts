import { User } from '../../users/entities/user.entity';
export declare class Room {
    id: string;
    name: string;
    hostId: number;
    host: User;
    participants: any[];
    votes: Record<number, string | null>;
    revealed: boolean;
    task: any;
    sessionStartedAt: Date;
    updatedAt: Date;
}
