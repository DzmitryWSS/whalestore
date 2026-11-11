import { CreateUserDto, LoginDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { PrismaService } from 'src/prisma.service';
import { FileService } from 'src/file/file.service';
import { JwtService } from '@nestjs/jwt';
import { Response } from 'express';
export declare class UsersService {
    private prisma;
    private readonly fileService;
    private readonly jwtService;
    constructor(prisma: PrismaService, fileService: FileService, jwtService: JwtService);
    create(res: Response, createUserDto: CreateUserDto, avatar: any): Promise<{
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
    login(res: Response, { email, password }: LoginDto): Promise<{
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
    resetPassword(emailOrUsername: string): Promise<void>;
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
    update(id: string, updateUserDto: UpdateUserDto, avatar: any): Promise<{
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
    remove(id: string): Promise<void>;
    findUserById(id: string): Promise<{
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
    changeAvatar(avatar: any, userId: string): Promise<{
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
    changePassword(userId: string, old: string, newPassword: string): Promise<void>;
}
