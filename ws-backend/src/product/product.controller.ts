import { BadRequestException, Controller, Get, Post, Body, Patch, Param, Delete, UseInterceptors, UploadedFiles, ParseIntPipe, HttpCode, HttpStatus, Req, Header, Res, UseGuards } from '@nestjs/common';
import { Response } from 'express';
import { ProductService } from './product.service';
import { CoursePickerDto, CreateProductDto, HelpDto, RepairRequestDto, TradeInDto, UpdateVariantDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { AnyFilesInterceptor, FileFieldsInterceptor } from '@nestjs/platform-express';
import { OrderService } from 'src/bot/bot.service';
import { StaffGuard } from 'src/staff/staff.guard';
import { Section } from 'src/staff/staff.decorators';
import { RateLimit, RateLimitGuard } from 'src/common/rate-limit';
import { PublicInputGuard } from 'src/common/public-input';
import { MANY_FILES } from 'src/file/upload-limits';

@Controller('product')
export class ProductController {
  constructor(private readonly productService: ProductService, private tgOrder: OrderService) { }

  // product.controller.ts
  @UseGuards(StaffGuard)
  @Section('goods', 'Товары')
  @Post()
  @UseInterceptors(AnyFilesInterceptor({ limits: MANY_FILES }))
  async create(
    @Body() createProductDto: CreateProductDto,
    @UploadedFiles() files: Express.Multer.File[]
  ) {
    console.log('📦 Creating product');
    console.log('📁 Files received:', files?.length || 0);

    // Fayllarni DTO bilan birga service ga uzatish
    return this.productService.create(createProductDto, files);
  }

  @UseGuards(PublicInputGuard, RateLimitGuard)
  @RateLimit({ name: 'product-forms-ip', limit: 10, windowSec: 600, by: 'ip' })
  @Post("help")
  async sendHelp(@Body() dto: HelpDto) {
    await this.productService.sendHelpForm(dto);
    return { message: 'Заявка успешно отправлена' };
  }

  @UseGuards(PublicInputGuard, RateLimitGuard)
  @RateLimit({ name: 'product-forms-ip', limit: 10, windowSec: 600, by: 'ip' })
  @Post('trade-in-request')
  async sendTradeInRequest(
    @Body() data: TradeInDto,
  ) {
    return this.productService.sendTradeInRequest(data);
  }

  @UseGuards(PublicInputGuard, RateLimitGuard)
  @RateLimit({ name: 'product-forms-ip', limit: 10, windowSec: 600, by: 'ip' })
  @Post('course-picker')
  async sendCoursePicker(@Req() req: Request) {

    // Body ni olish
    const body = req.body as any;

    const dto = {
      name: body.name,
      phone: body.phone,
      consent: body.consent === true || body.consent === 'true'
    };
    if (!dto.consent) throw new BadRequestException('Необходимо согласие на обработку персональных данных');

    return this.productService.sendCoursePicker(dto);
  }

  // POST /product/repair-request
  @UseGuards(PublicInputGuard, RateLimitGuard)
  @RateLimit({ name: 'product-forms-ip', limit: 10, windowSec: 600, by: 'ip' })
  @Post('repair-request')
  @HttpCode(HttpStatus.OK)
  async repairRequest(@Body() dto: RepairRequestDto) {
    return this.productService.sendRepairRequest(dto);
  }

  // Legacy order intake: no caller on the site any more (orders go through POST /lead, which re-prices them on the server).
  // It trusted the prices, the total and the owner (userId) sent by the client, so it is staff-only now.
  @UseGuards(StaffGuard)
  @Section('orders', 'Заказы')
  @Post("send-order2/:userId")
  sendOrderToEmail2(
    @Param("userId") userId: string,
    @Body()
    body: {
      products: any[];
      totalPrice: number;
      fio: string;
      email: string;
      phone: string;
      address: string;
      deltype: string
    }
  ) {
    return this.productService.sendOrderToEmail2(userId, body);
  }

  // legacy order intake — staff only (see above)
  @UseGuards(StaffGuard)
  @Section('orders', 'Заказы')
  @Post("send-order4")
  sendOrderToEmail4(
    @Body()
    body: {
      products: any[];
      totalPrice: number;
      fio: string;
      email: string;
      phone: string;
      address: string;
      deltype: string
    }
  ) {
    return this.productService.sendOrderToEmail4(body);
  }

  @Get("search/:query")
  searchProducts(@Param('query') query: string) {
    return this.productService.searchProducts(query);
  }

  @Get("all/:page/:limit")
  findAll(@Param('page') page: number, @Param('limit') limit: number) {
    return this.productService.findAll(+page, +limit);
  }


  @Get("/category/slug/:slug/:page/:limit")
  getProductsByCategorySlug(@Param('slug') slug: string, @Param('page') page: number, @Param('limit') limit: number) {
    return this.productService.getProductsByCategorySlug(+page, +limit, slug);
  }

  @Get("/category/:categoryId/:page/:limit")
  getProductsByCategoryId(@Param('categoryId') categoryId: number, @Param('page') page: number, @Param('limit') limit: number) {
    return this.productService.getProductsByCategoryId(+page, +limit, +categoryId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.productService.findOne(+id);
  }

  @UseGuards(StaffGuard)
  @Section('goods', 'Товары')
  @Patch('variant/:id')
  updateVariant(@Param('id') id: string, @Body() updateProductDto: UpdateVariantDto) {
    return this.productService.updateVariant(id, updateProductDto);
  }
  @UseGuards(StaffGuard)
  @Section('goods', 'Товары')
  @Patch(':id')
  @UseInterceptors(AnyFilesInterceptor({ limits: MANY_FILES }))
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateProductDto: UpdateProductDto,
    @UploadedFiles() files: Express.Multer.File[]
  ) {
    console.log('🔄 Updating product:', id);
    console.log('📦 Update DTO:', updateProductDto);
    console.log('📁 Files received:', files?.length || 0);

    // Fayllarni DTO bilan birga service ga uzatish
    return this.productService.update(id, updateProductDto, files);
  }

  @UseGuards(StaffGuard)
  @Section('goods', 'Товары')
  @Delete('variant/remove/:id')
  removeVariant(@Param('id') id: string) {
    return this.productService.removeProductVariant(id);
  }


  @UseGuards(StaffGuard)
  @Section('goods', 'Товары')
  @Delete('variant/:variantId/images/:imageId')
  async removeImage(
    @Param('variantId') variantId: string,
    @Param('imageId') imageId: string
  ) {
    return this.productService.removeImage(variantId, imageId);
  }


  @UseGuards(StaffGuard)
  @Section('goods', 'Товары')
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.productService.remove(+id);
  }

  @Get("slug/:slug")
  findBySlug(@Param('slug') slug: string) {
    return this.productService.findBySlug(slug);
  }

  // legacy order intake — staff only (see above)
  @UseGuards(StaffGuard)
  @Section('orders', 'Заказы')
  @Post("send-order3/:userId")
  sendOrderToEmail3(@Param('userId') userId: string, @Body() body: { product: any, totalPrice: number }) {
    return this.productService.sendOrderToEmail3(userId, body.product, body.totalPrice);
  }

  // legacy order intake — staff only (see above)
  @UseGuards(StaffGuard)
  @Section('orders', 'Заказы')
  @Post("quick-order")
  sendOrderToEmail(@Body() body: { product: any, totalPrice: number, fio: string, phone: string, email: string, memory: string, color: string }) {
    return this.productService.sendOrderToEmail(body.product, body.totalPrice, body.fio, body.phone, body.email, body.memory, body.color);
  }

  @Get('feed/xml')
  @Header('Content-Type', 'application/xml')
  @Header('Content-Disposition', 'attachment; filename="feed.xml"')
  async getFeedXml() {
    return this.productService.getYandexFeed();
  }

  @Get('feed/yml')
  @Header('Content-Type', 'application/xml')
  @Header('Content-Disposition', 'attachment; filename="feed.yml"')
  async getFeedYml() {
    return this.productService.getYandexFeed();
  }

  @Get('export/all')
  async exportAll(@Res() res: Response) {
    const yml = await this.productService.getYandexFeed();
    const csv = await this.productService.getCsvFeed();

    res.set({
      'Content-Type': 'application/zip',
      'Content-Disposition': 'attachment; filename="export.zip"',
    });

    const { ZipArchive } = require('archiver');
    const archive = new ZipArchive({
      zlib: { level: 9 }
    });

    archive.on('error', (err) => {
      throw err;
    });

    archive.pipe(res);
    archive.append(yml, { name: 'feed.yml' });
    archive.append(csv, { name: 'products.csv' });
    
    await archive.finalize();
  }
}
