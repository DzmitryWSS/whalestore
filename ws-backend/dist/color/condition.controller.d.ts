import { ConditionService } from './condition.service';
import { CreateConditionDto } from './dto/create-condition.dto';
import { UpdateConditionDto } from './dto/update-condition.dto';
export declare class ConditionController {
    private readonly conditionService;
    constructor(conditionService: ConditionService);
    create(createConditionDto: CreateConditionDto): Promise<{
        hex: string | null;
        id: number;
        name: string;
        createdAt: Date;
        updatedAt: Date;
    }>;
    findAll(): Promise<{
        hex: string | null;
        id: number;
        name: string;
        createdAt: Date;
        updatedAt: Date;
    }[]>;
    findOne(id: string): Promise<{
        hex: string | null;
        id: number;
        name: string;
        createdAt: Date;
        updatedAt: Date;
    }>;
    update(id: string, updateConditionDto: UpdateConditionDto): Promise<{
        hex: string | null;
        id: number;
        name: string;
        createdAt: Date;
        updatedAt: Date;
    }>;
    remove(id: string): Promise<{
        hex: string | null;
        id: number;
        name: string;
        createdAt: Date;
        updatedAt: Date;
    }>;
}
