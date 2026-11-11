import { ServiceService } from './service.service';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';
export declare class ServiceController {
    private readonly serviceService;
    constructor(serviceService: ServiceService);
    create(createServiceDto: CreateServiceDto): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        laborOnly: number;
        laborWithPart: number;
        serviceModelId: string | null;
    }>;
    findAll(page: number, limit: number): Promise<{
        data: {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            slug: string;
            laborOnly: number;
            laborWithPart: number;
            serviceModelId: string | null;
        }[];
        count: number;
    }>;
    findBySlug(slug: string): Promise<{
        serviceModel: {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            slug: string;
            serviceBrandId: string | null;
        };
    } & {
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        laborOnly: number;
        laborWithPart: number;
        serviceModelId: string | null;
    }>;
    findOne(id: string): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        laborOnly: number;
        laborWithPart: number;
        serviceModelId: string | null;
    }>;
    update(id: string, updateServiceDto: UpdateServiceDto): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        laborOnly: number;
        laborWithPart: number;
        serviceModelId: string | null;
    }>;
    remove(id: string): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        laborOnly: number;
        laborWithPart: number;
        serviceModelId: string | null;
    }>;
}
