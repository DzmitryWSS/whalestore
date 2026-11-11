import { PartialType } from '@nestjs/mapped-types';
import { CreateBlogStepDto } from './create-blog-step.dto';

export class UpdateBlogStepDto extends PartialType(CreateBlogStepDto) {}
