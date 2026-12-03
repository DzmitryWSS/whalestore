import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { FileModule } from './file/file.module';
import { AuthModule } from './auth/auth.module';
import { AdminModule } from './admin/admin.module';
import { UsersModule } from './users/users.module';
import { ConfigModule } from '@nestjs/config';
import { ServeStaticModule } from '@nestjs/serve-static';
import { BlogCategoryModule } from './blog-category/blog-category.module';
import { BlogModule } from './blog/blog.module';
import { BlogStepsModule } from './blog-steps/blog-steps.module';
import { ConditionModule } from './condition/condition.module';
import * as path from 'path';
import { ColorModule } from './color/condition.module';
import { MemoryModule } from './memory/condition.module';
import { CategoryModule } from './category/condition.module';
import { BrandModule } from './brand/condition.module';
import { ProductModule } from './product/product.module';
import { ProductModelModule } from './product-model/condition.module';
import { FiltrModule } from './filtr/filtr.module';
import { ServiceBrandModule } from './service-brand/service-brand.module';
import { ServiceModelModule } from './service-model/service-model.module';
import { ServiceModule } from './service/service.module';
import { BannerModule } from './banner/banner.module';
import { InfoModule } from './info/info.module';
import { SimtypeModule } from './simtype/simtype.module';
import { LeadModule } from './lead/lead.module';
import { SettingsModule } from './settings/settings.module';
import { MarketingModule } from './marketing/marketing.module';
import { FeedbackModule } from './feedback/feedback.module';
import { UsedModule } from './used/used.module';
import { StaticAccessoryModule } from './static-accessory/static-accessory.module';
import { CrmModule } from './crm/crm.module';
import { PricingModule } from './pricing/pricing.module';
import { ExportsModule } from './exports/exports.module';
import { UploadModule } from './upload/upload.module';
import { PricelistModule } from './pricelist/pricelist.module';
import { StaffModule } from './staff/staff.module';
import { SectionsModule } from './sections/sections.module';
import { SiteCacheModule } from './cache/cache.module';

@Module({
  imports: [
    PrismaModule,
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    ServeStaticModule.forRoot({
      rootPath: path.join(process.cwd(), 'uploads'), // loyihaning root'dan serve qilinadi
      serveStaticOptions: {
        index: false,
        // uploaded files are shown inside <img>; opened directly they must never run anything: no type sniffing, no scripts, sandboxed
        setHeaders: (res) => {
          res.setHeader('X-Content-Type-Options', 'nosniff');
          res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; sandbox");
        },
      },
    }),
    FileModule,
    AuthModule,
    AdminModule,
    UsersModule,
    BlogCategoryModule,
    BlogModule,
    BlogStepsModule,
    ConditionModule,
    ColorModule,
    MemoryModule,
    CategoryModule,
    BrandModule,
    ProductModule,
    ProductModelModule,
    FiltrModule,
    ServiceBrandModule,
    ServiceModelModule,
    ServiceModule,
    BannerModule,
    InfoModule,
    SimtypeModule,
    LeadModule,
    StaffModule,
    SectionsModule,
    SiteCacheModule,
    SettingsModule,
    MarketingModule,
    FeedbackModule,
    UsedModule,
    StaticAccessoryModule,
    CrmModule,
    PricingModule,
    ExportsModule,
    UploadModule,
    PricelistModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
