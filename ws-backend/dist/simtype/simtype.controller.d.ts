import { SimtypeService } from './simtype.service';
import { CreateSimtypeDto } from './dto/create-simtype.dto';
import { UpdateSimtypeDto } from './dto/update-simtype.dto';
export declare class SimtypeController {
    private readonly simtypeService;
    constructor(simtypeService: SimtypeService);
    create(createSimtypeDto: CreateSimtypeDto): Promise<{
        id: string;
        name: string;
    }>;
    findAll(): Promise<{
        id: string;
        name: string;
    }[]>;
    findOne(id: string): Promise<{
        id: string;
        name: string;
    }>;
    update(id: string, updateSimtypeDto: UpdateSimtypeDto): Promise<{
        id: string;
        name: string;
    }>;
    remove(id: string): Promise<{
        id: string;
        name: string;
    }>;
}
