import { IsDate, IsEmail, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateUserDto {
   @IsEmail()
   email?: string;

   @IsString()
   @IsOptional()
   middleName?: string;

   @IsOptional()
   @IsString()
   lastName?: string;

   @IsOptional()
   @IsString()
   firstName?: string;

   @IsOptional()
   @IsString()
   phone?: string;

   @IsString()
   password?: string;

   @IsOptional()
   @IsString()
   avatar?: string;

   @IsOptional()
   @IsDate()
   createdAt?: Date;
}

export class LoginDto {
   @IsNotEmpty()
   @IsString()
   email: string;

   @IsNotEmpty()
   @IsString()
   password: string;
}
