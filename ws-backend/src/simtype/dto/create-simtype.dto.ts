import { IsNotEmpty, IsString } from "class-validator";

export class CreateSimtypeDto {
    @IsNotEmpty()
    @IsString()
    name: string;
}
