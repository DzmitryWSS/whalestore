import { IsNotEmpty, IsNumber, IsString } from "class-validator";

export class CreateServiceDto {
    @IsNotEmpty()
    @IsString()
    name: string

    @IsNotEmpty()
    @IsNumber()
    laborOnly: number

    @IsNotEmpty()
    @IsNumber()
    laborWithPart: number

    @IsNotEmpty()
    @IsString()
    serviceModelId: string
}
