import { CreateConditionDto } from './dto/create-condition.dto';
import { UpdateConditionDto } from './dto/update-condition.dto';
import { PrismaService } from 'src/prisma.service';
export declare class ConditionService {
    private prisma;
    constructor(prisma: PrismaService);
    create(createConditionDto: CreateConditionDto): Promise<{
        id: number;
        name: string;
        createdAt: Date;
    }>;
    findAll(): Promise<{
        id: number;
        name: string;
        createdAt: Date;
    }[]>;
    findOne(id: number): Promise<{
        id: number;
        name: string;
        createdAt: Date;
    }>;
    update(id: number, updateConditionDto: UpdateConditionDto): Promise<{
        id: number;
        name: string;
        createdAt: Date;
    }>;
    remove(id: number): Promise<{
        id: number;
        name: string;
        createdAt: Date;
    }>;
}
