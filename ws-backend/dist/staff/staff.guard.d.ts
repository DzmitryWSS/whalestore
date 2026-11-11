import { CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from 'src/prisma.service';
export declare class StaffGuard implements CanActivate {
    private jwt;
    private prisma;
    private reflector;
    constructor(jwt: JwtService, prisma: PrismaService, reflector: Reflector);
    canActivate(ctx: ExecutionContext): Promise<boolean>;
}
