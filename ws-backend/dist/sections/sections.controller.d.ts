import { SectionsService } from './sections.service';
export declare class SectionsPublicController {
    private sections;
    constructor(sections: SectionsService);
    tree(): Promise<{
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
    redirects(): import(".prisma/client").Prisma.PrismaPromise<{
        from: string;
        to: string;
    }[]>;
}
export declare class SectionsOptionsController {
    private sections;
    constructor(sections: SectionsService);
    options(): import(".prisma/client").Prisma.PrismaPromise<{
        id: number;
        name: string;
        hidden: boolean;
        categoryId: number;
    }[]>;
}
export declare class SectionsAdminController {
    private sections;
    constructor(sections: SectionsService);
    tree(): Promise<{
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
    createCategory(body: any): Promise<{
        order: number;
        id: number;
        name: string;
        createdAt: Date;
        slug: string | null;
        icon: string | null;
        hidden: boolean;
        allLabel: string | null;
    }>;
    orderCategories(body: {
        ids: number[];
    }): Promise<{
        ok: boolean;
    }>;
    updateCategory(id: number, body: any): Promise<{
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
    createSubgroup(id: number, body: any): Promise<{
        order: number;
        id: number;
        name: string;
        createdAt: Date;
        slug: string;
        hidden: boolean;
        categoryId: number;
        keywords: string;
    }>;
    orderSubgroups(id: number, body: {
        ids: number[];
    }): Promise<{
        ok: boolean;
    }>;
    autofill(id: number): Promise<{
        assigned: number;
        left: number;
    }>;
    updateSubgroup(id: number, body: any): Promise<{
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
}
