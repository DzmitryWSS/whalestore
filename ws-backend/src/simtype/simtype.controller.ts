import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { SimtypeService } from './simtype.service';
import { CreateSimtypeDto } from './dto/create-simtype.dto';
import { UpdateSimtypeDto } from './dto/update-simtype.dto';
import { AdminGuard } from 'src/auth/admin.guard';

@Controller('simtype')
export class SimtypeController {
  constructor(private readonly simtypeService: SimtypeService) {}

  @UseGuards(AdminGuard)
  @Post()
  create(@Body() createSimtypeDto: CreateSimtypeDto) {
    return this.simtypeService.create(createSimtypeDto);
  }

  @Get()
  findAll() {
    return this.simtypeService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.simtypeService.findOne(id);
  }

  @UseGuards(AdminGuard)
  @Patch(':id')
  update(@Param('id') id: string, @Body() updateSimtypeDto: UpdateSimtypeDto) {
    return this.simtypeService.update(id, updateSimtypeDto);
  }

  @UseGuards(AdminGuard)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.simtypeService.remove(id);
  }
}
