import { CreateConditionDto } from './dto/create-condition.dto';
import { UpdateConditionDto } from './dto/update-condition.dto';
import { PrismaService } from 'src/prisma.service';
import { FileService } from 'src/file/file.service';
export declare class ConditionService {
    private prisma;
    private fileService;
    constructor(prisma: PrismaService, fileService: FileService);
    create(createConditionDto: CreateConditionDto, icon: any): Promise<{
        order: number;
        id: number;
        name: string;
        createdAt: Date;
        slug: string | null;
        icon: string | null;
        hidden: boolean;
        allLabel: string | null;
    }>;
    setSlug(): Promise<string>;
    findAll(): Promise<{
        order: number;
        id: number;
        name: string;
        createdAt: Date;
        slug: string | null;
        icon: string | null;
        hidden: boolean;
        allLabel: string | null;
    }[]>;
    findOne(id: number): Promise<{
        order: number;
        id: number;
        name: string;
        createdAt: Date;
        slug: string | null;
        icon: string | null;
        hidden: boolean;
        allLabel: string | null;
    }>;
    update(id: number, updateConditionDto: UpdateConditionDto, picture: any): Promise<{
        order: number;
        id: number;
        name: string;
        createdAt: Date;
        slug: string | null;
        icon: string | null;
        hidden: boolean;
        allLabel: string | null;
    }>;
    remove(id: number): Promise<{
        order: number;
        id: number;
        name: string;
        createdAt: Date;
        slug: string | null;
        icon: string | null;
        hidden: boolean;
        allLabel: string | null;
    }>;
}
