import { Body, Controller, Get, Param, Post, Query, Res, UploadedFiles, UseInterceptors } from '@nestjs/common';
import { FiltrService } from './filtr.service';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { Response } from 'express';
import * as path from 'path';
import * as fs from 'fs';

@Controller('filtr')
export class FiltrController {
  constructor(private readonly filtrService: FiltrService) { }

  @Post()
  async filterProducts(@Body() body: any) {
    return this.filtrService.filterProducts(body);
  }

  @Get('filter-data/:slug')
  async getFilterData(
    @Param('slug') slug: string,
    @Query('modelId') modelId?: string,
    @Query('brandId') brandId?: string,
  ) {
    const mId = modelId ? Number(modelId) : undefined;
    const bId = brandId ? Number(brandId) : undefined;

    return this.filtrService.getFilterData(
      slug,
      Number.isFinite(mId) ? mId : undefined,
      Number.isFinite(bId) ? bId : undefined,
    );
  }

  // 🟢 Parametrni to‘g‘ri olish kerak
  @Get('brands-and-models-by-category/:categoryId')
  async getBrandsAndModelsByCategory(@Param('categoryId') categoryId: string) {
    return this.filtrService.getBrandsAndModelsByCategory(Number(categoryId));
  }

  @Get('best-offers')
  async getBestOffers() {
    return this.filtrService.getBestOffers();
  }

  @Get('is-has-product/:slug')
  async isHasProduct(@Param('slug') slug: string) {
    return this.filtrService.isHasProduct(slug);
  }

  @Get('clean-all-sim-type-id-products')
  async cleanAllSimTypeIdProducts() {
    return this.filtrService.cleanAllSimTypeIdProducts();
  }

  @Get('filtr-by-varianst-sim-type-products/:simtypeId')
  async filtrByVarianstSimTypeProducts(@Param('simtypeId') simtypeId: string) {
    return this.filtrService.filtrByVarianstSimTypeProducts(simtypeId);
  }
}
