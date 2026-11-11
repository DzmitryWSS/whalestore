import { IsString } from "class-validator";

export class CreateConditionDto {
   @IsString()
   name: string
}
