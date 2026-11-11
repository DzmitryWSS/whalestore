import { PartialType } from '@nestjs/mapped-types';
import { CreateSimtypeDto } from './create-simtype.dto';

export class UpdateSimtypeDto extends PartialType(CreateSimtypeDto) {}
