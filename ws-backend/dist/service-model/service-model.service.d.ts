import { CreateServiceModelDto } from './dto/create-service-model.dto';
import { UpdateServiceModelDto } from './dto/update-service-model.dto';
import { PrismaService } from 'src/prisma.service';
export declare class ServiceModelService {
    private prisma;
    constructor(prisma: PrismaService);
    create(createServiceModelDto: CreateServiceModelDto): Promise<void>;
    findAll(page: number, limit: number): Promise<{
        data: {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            slug: string;
            serviceBrandId: string | null;
        }[];
        count: number;
    }>;
    findOne(id: string): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        serviceBrandId: string | null;
    }>;
    findBySlug(slug: string): Promise<{
        services: {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            slug: string;
            laborOnly: number;
            laborWithPart: number;
            serviceModelId: string | null;
        }[];
    } & {
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        serviceBrandId: string | null;
    }>;
    update(id: string, updateServiceModelDto: UpdateServiceModelDto): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        serviceBrandId: string | null;
    }>;
    remove(id: string): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        serviceBrandId: string | null;
    }>;
}
