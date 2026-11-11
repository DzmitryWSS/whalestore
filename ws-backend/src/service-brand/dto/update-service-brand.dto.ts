import { PartialType } from '@nestjs/mapped-types';
import { CreateServiceBrandDto } from './create-service-brand.dto';

export class UpdateServiceBrandDto extends PartialType(CreateServiceBrandDto) {}
