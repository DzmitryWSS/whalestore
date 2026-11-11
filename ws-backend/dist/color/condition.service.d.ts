import { CreateConditionDto } from './dto/create-condition.dto';
import { UpdateConditionDto } from './dto/update-condition.dto';
import { PrismaService } from 'src/prisma.service';
export declare class ConditionService {
    private prisma;
    constructor(prisma: PrismaService);
    create(createConditionDto: CreateConditionDto): Promise<{
        hex: string | null;
        id: number;
        name: string;
        createdAt: Date;
        updatedAt: Date;
    }>;
    findAll(): Promise<{
        hex: string | null;
        id: number;
        name: string;
        createdAt: Date;
        updatedAt: Date;
    }[]>;
    findOne(id: number): Promise<{
        hex: string | null;
        id: number;
        name: string;
        createdAt: Date;
        updatedAt: Date;
    }>;
    update(id: number, updateConditionDto: UpdateConditionDto): Promise<{
        hex: string | null;
        id: number;
        name: string;
        createdAt: Date;
        updatedAt: Date;
    }>;
    remove(id: number): Promise<{
        hex: string | null;
        id: number;
        name: string;
        createdAt: Date;
        updatedAt: Date;
    }>;
}
