import { CreateSimtypeDto } from './dto/create-simtype.dto';
import { UpdateSimtypeDto } from './dto/update-simtype.dto';
import { PrismaService } from 'src/prisma.service';
export declare class SimtypeService {
    private prisma;
    constructor(prisma: PrismaService);
    create(createSimtypeDto: CreateSimtypeDto): Promise<{
        id: string;
        name: string;
    }>;
    findAll(): Promise<{
        id: string;
        name: string;
    }[]>;
    findOne(id: string): Promise<{
        id: string;
        name: string;
    }>;
    update(id: string, updateSimtypeDto: UpdateSimtypeDto): Promise<{
        id: string;
        name: string;
    }>;
    remove(id: string): Promise<{
        id: string;
        name: string;
    }>;
}
