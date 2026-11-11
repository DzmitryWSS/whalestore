import { ServiceModelService } from './service-model.service';
import { CreateServiceModelDto } from './dto/create-service-model.dto';
import { UpdateServiceModelDto } from './dto/update-service-model.dto';
export declare class ServiceModelController {
    private readonly serviceModelService;
    constructor(serviceModelService: ServiceModelService);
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
    findOne(id: string): Promise<{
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
