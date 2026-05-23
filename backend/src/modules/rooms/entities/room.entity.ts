import {
  Entity,
  PrimaryColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';

@Entity('rooms')
export class Room {
  @PrimaryColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column()
  hostId: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'hostId' })
  host: User;

  @Column({
    type: process.env.DATABASE_TYPE === 'sqlite' ? 'text' : 'jsonb',
    default: '[]',
    transformer: {
      to: (value: any) => (typeof value === 'string' ? value : JSON.stringify(value || [])),
      from: (value: string) => {
        try {
          return JSON.parse(value || '[]');
        } catch {
          return [];
        }
      },
    },
  })
  participants: any[];

  @Column({
    type: process.env.DATABASE_TYPE === 'sqlite' ? 'text' : 'jsonb',
    default: '{}',
    transformer: {
      to: (value: any) => (typeof value === 'string' ? value : JSON.stringify(value || {})),
      from: (value: string) => {
        try {
          return JSON.parse(value || '{}');
        } catch {
          return {};
        }
      },
    },
  })
  votes: Record<number, string | null>;

  @Column({ default: false })
  revealed: boolean;

  @Column({
    type: process.env.DATABASE_TYPE === 'sqlite' ? 'text' : 'jsonb',
    nullable: true,
    transformer: {
      to: (value: any) => (value ? (typeof value === 'string' ? value : JSON.stringify(value)) : null),
      from: (value: string | null) => {
        try {
          return value ? JSON.parse(value) : null;
        } catch {
          return null;
        }
      },
    },
  })
  task: any;

  @CreateDateColumn()
  sessionStartedAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
