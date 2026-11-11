import { IsBoolean, IsIn, IsInt, IsOptional, IsString, Max, MaxLength, Min, MinLength } from 'class-validator';

export class ReviewDto {
  @IsString() @MaxLength(200) productName: string;
  @IsOptional() @IsString() @MaxLength(200) productSlug?: string;
  @IsString() @MinLength(2) @MaxLength(80) author: string;
  @IsInt() @Min(1) @Max(5) rating: number;
  @IsString() @MinLength(5) @MaxLength(3000) text: string;
  @IsOptional() @IsString() website?: string; // honeypot
}

export class QuestionDto {
  @IsString() @MaxLength(200) productName: string;
  @IsOptional() @IsString() @MaxLength(200) productSlug?: string;
  @IsString() @MinLength(5) @MaxLength(2000) question: string;
  @IsOptional() @IsString() @MaxLength(40) phone?: string;
  @IsOptional() @IsString() @MaxLength(80) name?: string;
  @IsOptional() @IsString() website?: string;
}

export class ModerateDto {
  @IsOptional() @IsIn(['PENDING', 'PUBLISHED', 'HIDDEN']) status?: 'PENDING' | 'PUBLISHED' | 'HIDDEN';
  @IsOptional() @IsString() @MaxLength(3000) reply?: string;  // ответ магазина на отзыв
  @IsOptional() @IsString() @MaxLength(3000) answer?: string; // ответ на вопрос
}

export class WatchDto {
  @IsIn(['STOCK', 'PRICE']) kind: 'STOCK' | 'PRICE';
  @IsString() @MaxLength(200) productName: string;
  @IsOptional() @IsString() @MaxLength(200) productSlug?: string;
  @IsOptional() @IsString() @MaxLength(200) variant?: string;
  @IsString() @MinLength(10) @MaxLength(40) phone: string;
  @IsOptional() @IsString() website?: string;
}

export class WatchPatchDto {
  @IsBoolean() done: boolean;
}
