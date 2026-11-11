import { Type } from 'class-transformer';
import { IsArray, IsBoolean, IsIn, IsInt, IsOptional, IsString, MaxLength, Min, ValidateNested } from 'class-validator';

export class LeadPatchDto {
  @IsOptional() @IsIn(['NEW', 'IN_WORK', 'WAITING', 'DONE', 'CANCELED', 'SPAM']) status?: string;
  @IsOptional() @IsString() @MaxLength(120) assignee?: string;
}

export class NoteDto {
  @IsString() @MaxLength(1000) text: string;
}

export class OrderLineDto {
  @IsString() @MaxLength(300) name: string;
  @IsInt() @Min(1) qty: number;
  @IsInt() @Min(0) price: number;
  @IsOptional() @IsString() @MaxLength(60) imei?: string;
}

export class OrderPatchDto {
  @IsOptional() @IsInt() @Min(0) step?: number;          // 0 Новый · 1 Подтверждён · 2 Собран · 3 В пути · 4 Выдан
  @IsOptional() @IsBoolean() canceled?: boolean;         // Отменён
  @IsOptional() @IsString() @MaxLength(60) pay?: string;
  @IsOptional() @IsString() @MaxLength(300) dlv?: string;
  @IsOptional() @IsString() @MaxLength(40) phone?: string;
  @IsOptional() @IsString() @MaxLength(2000) comment?: string;
  @IsOptional() @IsArray() @ValidateNested({ each: true }) @Type(() => OrderLineDto) lines?: OrderLineDto[];
}

export class CustomerNoteDto {
  @IsString() @MaxLength(1000) note: string;
}
