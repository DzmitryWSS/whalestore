import { IsNotEmpty, IsOptional, IsString } from "class-validator";

export class CreateBlogDto {
   @IsString()
   @IsNotEmpty()
   title: string;

   @IsString()
   @IsOptional()
   slug: string;

   @IsString()
   @IsNotEmpty()
   content: string;

   @IsString()
   @IsNotEmpty()
   blogCategoryId: string;
}
