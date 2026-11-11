import { BlogService } from './blog.service';
import { CreateBlogDto } from './dto/create-blog.dto';
import { UpdateBlogDto } from './dto/update-blog.dto';
export declare class BlogController {
    private readonly blogService;
    constructor(blogService: BlogService);
    create(createBlogDto: CreateBlogDto, files: any): Promise<{
        image: string | null;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        title: string;
        slug: string;
        content: string;
        blogCategoryId: string;
    }>;
    getByCatId(catId: string): Promise<{
        image: string | null;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        title: string;
        slug: string;
        content: string;
        blogCategoryId: string;
    }[]>;
    findAll(page: number, limit: number): Promise<{
        data: ({
            blogSteps: {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                title: string;
                content: string;
                blogId: string;
            }[];
        } & {
            image: string | null;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            title: string;
            slug: string;
            content: string;
            blogCategoryId: string;
        })[];
        count: number;
    }>;
    getBySlug(slug: string): Promise<{
        blogSteps: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            title: string;
            content: string;
            blogId: string;
        }[];
    } & {
        image: string | null;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        title: string;
        slug: string;
        content: string;
        blogCategoryId: string;
    }>;
    findOne(id: string): Promise<{
        image: string | null;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        title: string;
        slug: string;
        content: string;
        blogCategoryId: string;
    }>;
    update(id: string, updateBlogDto: UpdateBlogDto, files: any): Promise<{
        image: string | null;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        title: string;
        slug: string;
        content: string;
        blogCategoryId: string;
    }>;
    remove(id: string): Promise<{
        image: string | null;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        title: string;
        slug: string;
        content: string;
        blogCategoryId: string;
    }>;
}
