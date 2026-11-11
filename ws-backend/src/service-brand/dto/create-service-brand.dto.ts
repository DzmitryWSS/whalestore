import { IsNotEmpty, IsString } from "class-validator";

export class CreateServiceBrandDto {
    @IsString()
    @IsNotEmpty()
    name: string
}
