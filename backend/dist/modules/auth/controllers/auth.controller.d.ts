import { Response, Request } from 'express';
import { AuthService } from '../services/auth.service';
import { RegisterDto } from '../dtos/register.dto';
import { LoginDto } from '../dtos/login.dto';
export declare class AuthController {
    private authService;
    constructor(authService: AuthService);
    register(registerDto: RegisterDto): Promise<import("../../users/entities/user.entity").User>;
    login(loginDto: LoginDto, response: Response): Promise<import("../../users/entities/user.entity").User>;
    logout(response: Response): Promise<{
        message: string;
    }>;
    refresh(request: Request, response: Response): Promise<import("../../users/entities/user.entity").User>;
}
