import { UsersService } from './users.service';
import { CreateUserDto, LoginDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { Response } from 'express';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    create(createUserDto: CreateUserDto, files: any, res: Response): Promise<{
        id: string;
        createdAt: Date;
        email: string | null;
        middleName: string | null;
        lastName: string | null;
        firstName: string | null;
        phone: string | null;
        avatar: string | null;
        updatedAt: Date;
    }>;
    login(res: Response, body: LoginDto): Promise<{
        id: string;
        createdAt: Date;
        email: string | null;
        middleName: string | null;
        lastName: string | null;
        firstName: string | null;
        phone: string | null;
        avatar: string | null;
        updatedAt: Date;
    }>;
    logout(res: Response): Promise<{
        message: string;
    }>;
    resetPassword(emailOrUsername: string): Promise<void>;
    changeAvatar(files: any, req: any): Promise<{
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
    findAll(): Promise<{
        id: string;
        createdAt: Date;
        email: string;
        lastName: string;
        firstName: string;
        phone: string;
        avatar: string;
        updatedAt: Date;
    }[]>;
    findOne(id: string): Promise<{
        id: string;
        createdAt: Date;
        email: string | null;
        middleName: string | null;
        lastName: string | null;
        firstName: string | null;
        phone: string | null;
        avatar: string | null;
        updatedAt: Date;
    }>;
    update(req: any, updateUserDto: UpdateUserDto, files: any): Promise<{
        id: string;
        createdAt: Date;
        email: string | null;
        middleName: string | null;
        lastName: string | null;
        firstName: string | null;
        phone: string | null;
        avatar: string | null;
        updatedAt: Date;
    }>;
    changePassword(req: any, old: string, newPassword: string): Promise<void>;
    remove(id: string): Promise<void>;
}
