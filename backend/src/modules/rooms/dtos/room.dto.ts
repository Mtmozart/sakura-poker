import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class CreateRoomDto {
  @ApiProperty({ example: 'Sprint Planning 24' })
  @IsNotEmpty()
  @IsString()
  name: string;
}

export class UpdateTaskDto {
  @ApiProperty({ example: 'Implement login page' })
  @IsNotEmpty()
  @IsString()
  title: string;

  @ApiProperty({ example: 'Create a responsive login form with validation' })
  @IsString()
  description?: string;

  @ApiProperty({ example: ['Frontend', 'Auth'] })
  tags?: string[];

  @ApiProperty({ example: 'https://jira.com/task/1' })
  externalUrl?: string;
}
