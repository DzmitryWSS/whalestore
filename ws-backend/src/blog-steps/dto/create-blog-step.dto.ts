import { IsString } from "class-validator";

export class CreateBlogStepDto {
   @IsString()
   title: string

   @IsString()
   content: string

   @IsString()
   blogId: string
}