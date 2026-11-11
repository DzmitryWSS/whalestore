import { IsBoolean, IsDateString, IsIn, IsInt, IsOptional, IsString, Max, MaxLength, Min, MinLength } from 'class-validator';

export class PromoDto {
  @IsString() @MinLength(2) @MaxLength(40) code: string;
  @IsIn(['RUB', 'PCT']) type: 'RUB' | 'PCT';
  @IsInt() @Min(0) value: number;
  @IsOptional() @IsInt() @Min(0) minSum?: number;
  @IsOptional() @IsDateString() until?: string | null;
  @IsOptional() @IsInt() @Min(0) limit?: number;
  @IsOptional() @IsBoolean() on?: boolean;
}

export class PromoPatchDto {
  @IsOptional() @IsString() @MinLength(2) @MaxLength(40) code?: string;
  @IsOptional() @IsIn(['RUB', 'PCT']) type?: 'RUB' | 'PCT';
  @IsOptional() @IsInt() @Min(0) value?: number;
  @IsOptional() @IsInt() @Min(0) minSum?: number;
  @IsOptional() until?: string | null;
  @IsOptional() @IsInt() @Min(0) limit?: number;
  @IsOptional() @IsBoolean() on?: boolean;
}

export class PromoCheckDto {
  @IsString() @MaxLength(40) code: string;
  @IsInt() @Min(0) sum: number;
}

export class CampaignDto {
  @IsString() @MaxLength(200) title: string;
  @IsOptional() @IsString() @MaxLength(300) text?: string;
  @IsOptional() @IsString() @MaxLength(300) link?: string;
  @IsOptional() @IsIn(['HERO', 'PROMO']) place?: 'HERO' | 'PROMO';
  @IsOptional() from?: string | null;
  @IsOptional() to?: string | null;
  @IsOptional() @IsBoolean() on?: boolean;
}
