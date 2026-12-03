import { ArrayMaxSize, IsArray, IsBoolean, IsIn, IsInt, IsOptional, IsString, Matches, Max, MaxLength, Min, MinLength } from 'class-validator';

export const ACC_SUBS = ['case', 'glass', 'charger', 'cable', 'magsafe', 'audio', 'tracker', 'stylus'] as const;

export class StaticAccessoryDto {
  // acc-... : по адресу открывается /product/<slug>, он же id в корзине и заказе
  @Matches(/^acc-[a-z0-9]+(-[a-z0-9]+)*$/, { message: 'Адрес: латиница, цифры и дефисы, начинается с acc-' }) @MaxLength(80) slug: string;
  @IsString() @MinLength(2) @MaxLength(160) title: string;
  @IsIn(ACC_SUBS as unknown as string[]) sub: string;
  @IsOptional() @IsString() @MaxLength(60) brand?: string;
  @IsOptional() @IsString() @MaxLength(60) kind?: string;
  @IsInt() @Min(1) @Max(10_000_000) price: number;
  @IsOptional() @IsArray() @ArrayMaxSize(60) @IsString({ each: true }) @MaxLength(60, { each: true }) fits?: string[];
  @IsOptional() @IsString() @MaxLength(60) colorName?: string;
  @IsOptional() @Matches(/^#[0-9a-fA-F]{6}$/) colorHex?: string;
  @IsOptional() @IsBoolean() isHit?: boolean;
  @IsOptional() @IsString() @MaxLength(2000) description?: string;
  @IsOptional() @IsArray() @ArrayMaxSize(10) @IsString({ each: true }) photos?: string[];
  @IsOptional() @IsBoolean() isActive?: boolean;
  @IsOptional() @IsInt() @Min(0) @Max(100000) sort?: number;
}

export class StaticAccessoryPatchDto {
  @IsOptional() @IsString() @MinLength(2) @MaxLength(160) title?: string;
  @IsOptional() @IsIn(ACC_SUBS as unknown as string[]) sub?: string;
  @IsOptional() @IsString() @MaxLength(60) brand?: string;
  @IsOptional() @IsString() @MaxLength(60) kind?: string;
  @IsOptional() @IsInt() @Min(1) @Max(10_000_000) price?: number;
  @IsOptional() @IsArray() @ArrayMaxSize(60) @IsString({ each: true }) @MaxLength(60, { each: true }) fits?: string[];
  @IsOptional() @IsString() @MaxLength(60) colorName?: string;
  @IsOptional() @Matches(/^#[0-9a-fA-F]{6}$/) colorHex?: string;
  @IsOptional() @IsBoolean() isHit?: boolean;
  @IsOptional() @IsString() @MaxLength(2000) description?: string;
  @IsOptional() @IsArray() @ArrayMaxSize(10) @IsString({ each: true }) photos?: string[];
  @IsOptional() @IsBoolean() isActive?: boolean;
  @IsOptional() @IsInt() @Min(0) @Max(100000) sort?: number;
}
