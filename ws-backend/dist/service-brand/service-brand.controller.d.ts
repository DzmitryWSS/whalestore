import { ServiceBrandService } from './service-brand.service';
import { CreateServiceBrandDto } from './dto/create-service-brand.dto';
import { UpdateServiceBrandDto } from './dto/update-service-brand.dto';
export declare class ServiceBrandController {
    private readonly serviceBrandService;
    constructor(serviceBrandService: ServiceBrandService);
    create(createServiceBrandDto: CreateServiceBrandDto, files: any): Promise<{
        image: string;
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
    }>;
    findAll(page: number, limit: number): Promise<{
        data: {
            image: string;
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            slug: string;
        }[];
        count: number;
    }>;
    findAllByModel(): Promise<({
        models: {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            slug: string;
            serviceBrandId: string | null;
        }[];
    } & {
        image: string;
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
    })[]>;
    getModelsByBrand(id: string): Promise<{
        models: {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            slug: string;
            serviceBrandId: string | null;
        }[];
    } & {
        image: string;
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
    }>;
    getModelByBrandSlug(slug: string): Promise<{
        models: {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            slug: string;
            serviceBrandId: string | null;
        }[];
    } & {
        image: string;
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
    }>;
    findOne(id: string): Promise<{
        image: string;
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
    }>;
    update(id: string, updateServiceBrandDto: UpdateServiceBrandDto, files?: any): Promise<{
        image: string;
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
    }>;
    remove(id: string): Promise<{
        image: string;
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
    }>;
}
