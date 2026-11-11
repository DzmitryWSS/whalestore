import { PrismaService } from 'src/prisma.service';
export declare const categoryPath: (slug: string) => string;
export declare const subgroupPath: (catSlug: string, subSlug: string) => string;
export declare const SYSTEM_SLUGS: string[];
export declare class SectionsService {
    private prisma;
    constructor(prisma: PrismaService);
    adminTree(): Promise<{
        locked: boolean;
        count: number;
        noSub: number;
        subgroups: {
            count: number;
            order: number;
            id: number;
            name: string;
            createdAt: Date;
            slug: string;
            hidden: boolean;
            categoryId: number;
            keywords: string;
        }[];
        order: number;
        id: number;
        name: string;
        createdAt: Date;
        slug: string | null;
        icon: string | null;
        hidden: boolean;
        allLabel: string | null;
    }[]>;
    publicTree(): Promise<{
        id: number;
        name: string;
        slug: string;
        icon: string;
        hidden: boolean;
        allLabel: string;
        subgroups: {
            id: number;
            name: string;
            slug: string;
            keywords: string;
        }[];
    }[]>;
    subgroupOptions(): import(".prisma/client").Prisma.PrismaPromise<{
        id: number;
        name: string;
        hidden: boolean;
        categoryId: number;
    }[]>;
    redirects(): import(".prisma/client").Prisma.PrismaPromise<{
        from: string;
        to: string;
    }[]>;
    private addRedirect;
    private freeCategorySlug;
    private freeSubSlug;
    private cleanSlug;
    createCategory(body: {
        name?: string;
        slug?: string;
    }): Promise<{
        order: number;
        id: number;
        name: string;
        createdAt: Date;
        slug: string | null;
        icon: string | null;
        hidden: boolean;
        allLabel: string | null;
    }>;
    updateCategory(id: number, body: {
        name?: string;
        slug?: string;
        hidden?: boolean;
        allLabel?: string;
    }): Promise<{
        order: number;
        id: number;
        name: string;
        createdAt: Date;
        slug: string | null;
        icon: string | null;
        hidden: boolean;
        allLabel: string | null;
    }>;
    removeCategory(id: number): Promise<{
        ok: boolean;
    }>;
    orderCategories(ids: number[]): Promise<{
        ok: boolean;
    }>;
    createSubgroup(categoryId: number, body: {
        name?: string;
        slug?: string;
        keywords?: string;
    }): Promise<{
        order: number;
        id: number;
        name: string;
        createdAt: Date;
        slug: string;
        hidden: boolean;
        categoryId: number;
        keywords: string;
    }>;
    updateSubgroup(id: number, body: {
        name?: string;
        slug?: string;
        hidden?: boolean;
        keywords?: string;
    }): Promise<{
        order: number;
        id: number;
        name: string;
        createdAt: Date;
        slug: string;
        hidden: boolean;
        categoryId: number;
        keywords: string;
    }>;
    removeSubgroup(id: number): Promise<{
        ok: boolean;
        released: number;
    }>;
    orderSubgroups(categoryId: number, ids: number[]): Promise<{
        ok: boolean;
    }>;
    private pick;
    autofill(categoryId: number): Promise<{
        assigned: number;
        left: number;
    }>;
    assignNew(productId: number): Promise<void>;
    validSubgroup(categoryId: number, subgroupId: number | null | undefined): Promise<number>;
}
