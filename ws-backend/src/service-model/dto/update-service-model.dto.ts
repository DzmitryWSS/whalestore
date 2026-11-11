import { PartialType } from '@nestjs/mapped-types';
import { CreateServiceModelDto } from './create-service-model.dto';

export class UpdateServiceModelDto extends PartialType(CreateServiceModelDto) {}
