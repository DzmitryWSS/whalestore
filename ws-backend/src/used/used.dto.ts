import { IsBoolean, IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

export class UsedDto {
  @IsString() @MaxLength(160) name: string;
  @IsOptional() @IsString() @MaxLength(40) memory?: string;
  @IsOptional() @IsString() @MaxLength(80) color?: string;
  @IsOptional() @IsString() @MaxLength(20) hex?: string;
  @IsInt() @Min(0) price: number;
  @IsOptional() @IsString() @MaxLength(40) condition?: string;
  @IsOptional() @IsInt() @Min(0) @Max(100) battery?: number;
  @IsOptional() @IsString() @MaxLength(120) kit?: string;
  @IsOptional() @IsString() @MaxLength(60) warranty?: string;
  @IsOptional() @IsBoolean() inStock?: boolean;
  @IsOptional() @IsString() @MaxLength(500) note?: string;
  @IsOptional() photos?: string[];
  @IsOptional() @IsString() @MaxLength(30) imei?: string;
  @IsOptional() @IsString() @MaxLength(60) serial?: string;
  @IsOptional() @IsInt() @Min(0) cost?: number;
  @IsOptional() @IsString() @MaxLength(200) source?: string;
}

export class UsedPatchDto {
  @IsOptional() @IsString() @MaxLength(160) name?: string;
  @IsOptional() @IsString() @MaxLength(40) memory?: string;
  @IsOptional() @IsString() @MaxLength(80) color?: string;
  @IsOptional() @IsString() @MaxLength(20) hex?: string;
  @IsOptional() @IsInt() @Min(0) price?: number;
  @IsOptional() @IsString() @MaxLength(40) condition?: string;
  @IsOptional() @IsInt() @Min(0) @Max(100) battery?: number;
  @IsOptional() @IsString() @MaxLength(120) kit?: string;
  @IsOptional() @IsString() @MaxLength(60) warranty?: string;
  @IsOptional() @IsBoolean() inStock?: boolean;
  @IsOptional() @IsString() @MaxLength(500) note?: string;
  @IsOptional() photos?: string[];
  @IsOptional() @IsString() @MaxLength(30) imei?: string;
  @IsOptional() @IsString() @MaxLength(60) serial?: string;
  @IsOptional() @IsInt() @Min(0) cost?: number;
  @IsOptional() @IsString() @MaxLength(200) source?: string;
}
