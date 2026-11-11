import { CreateBlogStepDto } from './dto/create-blog-step.dto';
import { UpdateBlogStepDto } from './dto/update-blog-step.dto';
import { PrismaService } from 'src/prisma.service';
export declare class BlogStepsService {
    private prisma;
    constructor(prisma: PrismaService);
    create(createBlogStepDto: CreateBlogStepDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        title: string;
        content: string;
        blogId: string;
    }>;
    findAll(): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        title: string;
        content: string;
        blogId: string;
    }[]>;
    findOne(id: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        title: string;
        content: string;
        blogId: string;
    }>;
    update(id: string, updateBlogStepDto: UpdateBlogStepDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        title: string;
        content: string;
        blogId: string;
    }>;
    remove(id: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        title: string;
        content: string;
        blogId: string;
    }>;
}
