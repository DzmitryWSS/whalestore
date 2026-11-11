import { IsString, IsNotEmpty, IsOptional } from 'class-validator';

export class CreateInfoDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  description?: string;
}