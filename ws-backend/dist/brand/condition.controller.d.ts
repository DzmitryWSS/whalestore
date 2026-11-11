import { ConditionService } from './condition.service';
import { CreateConditionDto } from './dto/create-condition.dto';
import { UpdateConditionDto } from './dto/update-condition.dto';
export declare class ConditionController {
    private readonly conditionService;
    constructor(conditionService: ConditionService);
    create(createConditionDto: CreateConditionDto): Promise<{
        id: number;
        name: string;
        createdAt: Date;
    }>;
    findAll(): Promise<{
        id: number;
        name: string;
        createdAt: Date;
    }[]>;
    findOne(id: string): Promise<{
        id: number;
        name: string;
        createdAt: Date;
    }>;
    update(id: string, updateConditionDto: UpdateConditionDto): Promise<{
        id: number;
        name: string;
        createdAt: Date;
    }>;
    remove(id: string): Promise<{
        id: number;
        name: string;
        createdAt: Date;
    }>;
}
