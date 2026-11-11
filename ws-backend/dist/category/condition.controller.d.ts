import { ConditionService } from './condition.service';
import { CreateConditionDto } from './dto/create-condition.dto';
import { UpdateConditionDto } from './dto/update-condition.dto';
export declare class ConditionController {
    private readonly conditionService;
    constructor(conditionService: ConditionService);
    create(createConditionDto: CreateConditionDto, files: any): Promise<{
        order: number;
        id: number;
        name: string;
        createdAt: Date;
        slug: string | null;
        icon: string | null;
        hidden: boolean;
        allLabel: string | null;
    }>;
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
    setSlug(): Promise<string>;
    findOne(id: string): Promise<{
        order: number;
        id: number;
        name: string;
        createdAt: Date;
        slug: string | null;
        icon: string | null;
        hidden: boolean;
        allLabel: string | null;
    }>;
    update(id: string, updateConditionDto: UpdateConditionDto, files: any): Promise<{
        order: number;
        id: number;
        name: string;
        createdAt: Date;
        slug: string | null;
        icon: string | null;
        hidden: boolean;
        allLabel: string | null;
    }>;
    remove(id: string): Promise<{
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
