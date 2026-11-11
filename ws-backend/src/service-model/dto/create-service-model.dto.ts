import { IsNotEmpty, IsString } from "class-validator";

export class CreateServiceModelDto {
    @IsNotEmpty()
    @IsString()
    name: string

    @IsString()
    @IsNotEmpty()
    serviceBrandId: string
}
