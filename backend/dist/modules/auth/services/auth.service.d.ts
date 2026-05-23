import { JwtService } from '@nestjs/jwt';
import { Response } from 'express';
import { UsersService } from '../../users/services/users.service';
import { LoginDto } from '../dtos/login.dto';
import { RegisterDto } from '../dtos/register.dto';
import { User } from '../../users/entities/user.entity';
export declare class AuthService {
    private usersService;
    private jwtService;
    constructor(usersService: UsersService, jwtService: JwtService);
    register(registerDto: RegisterDto): Promise<User>;
    login(loginDto: LoginDto, response: Response): Promise<User>;
    logout(response: Response): Promise<{
        message: string;
    }>;
    refresh(refreshToken: string, response: Response): Promise<User>;
    private generateTokens;
    private setCookies;
}
