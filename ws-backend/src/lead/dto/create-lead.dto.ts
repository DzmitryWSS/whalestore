import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
  ValidateNested,
} from 'class-validator';

export const LEAD_TYPES = ['ORDER', 'TRADE', 'QUICK', 'QA', 'SPECIAL', 'REPAIR', 'HELP', 'PICKER', 'CHAT', 'OTHER'] as const;
export const LEAD_STATUSES = ['NEW', 'IN_WORK', 'DONE', 'CANCELED', 'SPAM'] as const;

export class LeadRowDto {
  @IsString()
  @MaxLength(80)
  k: string;

  @IsString()
  @MaxLength(3000)
  v: string;
}

export class CreateLeadDto {
  @IsIn(LEAD_TYPES as unknown as string[])
  type: (typeof LEAD_TYPES)[number];

  @IsOptional() @IsString() @MaxLength(120)
  name?: string;

  @IsOptional() @IsString() @MaxLength(40)
  phone?: string;

  @IsOptional() @IsString() @MaxLength(160)
  email?: string;

  @IsOptional() @IsString() @MaxLength(300)
  source?: string;

  @IsOptional() @IsBoolean()
  consent?: boolean;

  @IsOptional() @IsInt()
  totalSum?: number;

  // промокод, применённый в корзине (проверяется на сервере)
  @IsOptional() @IsString() @MaxLength(40)
  promoCode?: string;

  // адрес доставки (менеджеру он приходит и в полях заявки)
  @IsOptional() @IsString() @MaxLength(300)
  address?: string;

  // поля заявки в том виде, в котором их увидит менеджер
  @IsArray()
  @ArrayMaxSize(40)
  @ValidateNested({ each: true })
  @Type(() => LeadRowDto)
  rows: LeadRowDto[];

  @IsOptional() @IsObject()
  payload?: Record<string, any>;

  // honeypot: у людей пустое
  @IsOptional() @IsString()
  website?: string;
}

export class UpdateLeadStatusDto {
  @IsIn(LEAD_STATUSES as unknown as string[])
  status: (typeof LEAD_STATUSES)[number];

  @IsOptional() @IsString() @MaxLength(1000)
  managerNote?: string;
}

// сообщение из чата-консультанта (и вопрос посетителя, и автоответ бота)
export class ChatMessageDto {
  @IsString() @MaxLength(64)
  session: string;

  @IsIn(['user', 'bot'])
  role: 'user' | 'bot';

  @IsString() @MaxLength(3000)
  text: string;

  // бот не знает ответа — нужен менеджер
  @IsOptional() @IsBoolean()
  escalate?: boolean;

  // телефон или Telegram, который оставил посетитель
  @IsOptional() @IsString() @MaxLength(80)
  contact?: string;

  @IsOptional() @IsString() @MaxLength(300)
  page?: string;

  // имя посетителя (необязательно) и согласие на обработку данных — нужно, если он оставил контакт (152-ФЗ)
  @IsOptional() @IsString() @MaxLength(80)
  name?: string;

  @IsOptional() @IsBoolean()
  consent?: boolean;

  // что менеджеру полезно знать о посетителе: заголовок страницы, откуда пришёл, устройство, корзина
  @IsOptional() @IsString() @MaxLength(200)
  pageTitle?: string;

  @IsOptional() @IsString() @MaxLength(200)
  referrer?: string;

  @IsOptional() @IsString() @MaxLength(60)
  device?: string;

  @IsOptional() @IsArray() @ArrayMaxSize(20) @ValidateNested({ each: true }) @Type(() => ChatCartLineDto)
  cart?: ChatCartLineDto[];

  @IsOptional() @IsString() @MaxLength(40)
  promoCode?: string;
}

// строка корзины посетителя в сообщении чата
export class ChatCartLineDto {
  @IsString() @MaxLength(200)
  title: string;

  @IsOptional() @IsString() @MaxLength(200)
  label?: string;

  @IsOptional() @IsInt()
  price?: number;

  @IsOptional() @IsInt()
  count?: number;
}
