import { AuthService } from './auth.service';
import { JwtService } from '@nestjs/jwt';
import { Response } from 'express';
import { UsersService } from 'src/users/users.service';
export declare class AuthController {
    private readonly authService;
    private jwt;
    private userService;
    constructor(authService: AuthService, jwt: JwtService, userService: UsersService);
    refresh(req: any, res: Response): Promise<{
        id: string;
        password: string;
        createdAt: Date;
        email: string | null;
        middleName: string | null;
        lastName: string | null;
        firstName: string | null;
        phone: string | null;
        avatar: string | null;
        updatedAt: Date;
    }>;
    loginAdmin(body: {
        username: string;
        password: string;
    }): Promise<any>;
}
