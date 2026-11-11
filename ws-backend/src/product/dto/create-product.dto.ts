import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  IsArray,
  IsInt,
  ValidateNested,
  MinLength,
  IsBoolean,
  IsEnum,
  Equals,
} from 'class-validator'
import { Type } from 'class-transformer'

// Variant rasmlari uchun DTO
class VariantImageDto {
  @IsOptional()
  id: any
  @IsString()
  path: string

  @IsString()
  alt?: string
}

class ProductVariantSimTypeDto {
  @IsNotEmpty()
  @IsString()
  simTypeId: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  price?: number;
}

class ProductVariantDto {
  @IsOptional()
  @IsString()
  id?: string

  @IsNotEmpty()
  @Type(() => Number)
  @IsInt()
  memoryId: number

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  price?: number

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  oldPrice?: number

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  discount?: number

  @IsOptional()
  isAvailable?: any

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  stock?: number

  @IsNotEmpty()
  colorId: any

  // ✅ IMAGES HAR BIR VARIANT UCHUN
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => VariantImageDto)
  images?: VariantImageDto[]

  @IsOptional()
  @IsString()
  diagonal?: string

  @IsOptional()
  @IsString()
  size?: string

  // ✅ YANGI: simTypes array'ni ob'ekt shaklida (simTypeId va price bilan)
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProductVariantSimTypeDto)
  simTypes?: ProductVariantSimTypeDto[];


  @IsOptional()
  @IsString()
  description?: string
}

export class CreateProductDto {
  @IsNotEmpty()
  @IsString()
  title: string

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  rating?: number

  @IsOptional()
  isAvailable?: any

  @IsOptional()
  isNew?: any

  @IsOptional()
  isHit?: any

  @IsOptional()
  isHero?: any

  @IsOptional()
  isBt?: any

  @IsOptional()
  @IsString()
  article?: string

  @IsOptional()
  @IsString()
  description?: string

  @IsNotEmpty()
  @Type(() => Number)
  @IsInt()
  brandId: number

  @IsNotEmpty()
  @Type(() => Number)
  @IsInt()
  categoryId: number

  // подгруппа внутри раздела (id); пусто — по словам автоподбора
  @IsOptional()
  subgroupId?: any

  @IsOptional()
  @IsString()
  type?: string

  @IsOptional()
  @IsString()
  class?: string

  @IsOptional()
  @IsString()
  line?: string

  @IsOptional()
  @IsString()
  series?: string

  @IsOptional()
  @IsString()
  system?: string

  @IsOptional()
  @IsString()
  version?: string

  @IsOptional()
  @IsString()
  diagonal?: string

  @IsOptional()
  @IsString()
  size?: string

  @IsOptional()
  @IsString()
  screenType?: string

  @IsOptional()
  @IsString()
  resolution?: string

  @IsOptional()
  @IsString()
  refreshRate?: string

  @IsOptional()
  @IsString()
  density?: string

  @IsOptional()
  @IsString()
  brightness?: string

  @IsOptional()
  @IsString()
  glass?: string

  @IsOptional()
  @IsString()
  aod?: string

  @IsOptional()
  @IsString()
  akb?: string

  @IsOptional()
  @IsString()
  conditionId?: string

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  modelId?: number

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  colorId?: number

  @IsOptional()
  @Type(() => ProductVariantDto)
  variants?: ProductVariantDto[]
}

export class UpdateVariantDto {
  @IsOptional()
  @IsNumber()
  price?: number;

  @IsOptional()
  @IsNumber()
  oldPrice?: number | null;

  @IsOptional()
  @IsNumber()
  discount?: number | null;

  @IsOptional()
  isAvailable?: boolean;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  stock?: number

  @IsOptional()
  colorId: any;

  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => VariantImageDto)
  images?: VariantImageDto[]

  @IsOptional()
  @IsString()
  diagonal?: string

  @IsOptional()
  @IsString()
  size?: string

  // ✅ YANGI: simTypes array
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProductVariantSimTypeDto)
  simTypes?: ProductVariantSimTypeDto[];

  @IsOptional()
  @IsString()
  description?: string
}

export class UpdateProductDto extends CreateProductDto {
  // Productni yangilash uchun kerak bo'lgan qo'shimcha fieldlar
}

export class HelpDto {
  @IsString()
  @MinLength(2)
  name: string;

  @IsString()
  @MinLength(10)
  phone: string;

  @Equals(true, { message: 'Необходимо согласие на обработку персональных данных' })
  consent: boolean;
}

export class RepairRequestDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  phone: string;

  @IsString()
  @IsNotEmpty()
  model: string;

  @IsString()
  @IsNotEmpty()
  problem: string;

  @IsOptional()
  @IsEnum(['yes', 'no'])
  previouslyServiced?: 'yes' | 'no';

  @Equals(true, { message: 'Необходимо согласие на обработку персональных данных' })
  agreeToPrivacy: boolean;
}



export class TradeInDto {
  @IsString()
  name: string;

  @IsString()
  phone: string;

  @IsOptional()
  @IsString()
  tgUsername?: string;

  @IsOptional()
  @IsString()
  oldDevice?: string;

  @IsOptional()
  @IsString()
  productTitle?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  productId?: number;

  // the Telegram text says «Согласие: Да»: it has to be true
  @Equals(true, { message: 'Необходимо согласие на обработку персональных данных' })
  consent: boolean;
}

export class CoursePickerDto {
  name: string;
  phone: string;
  consent: boolean;
}