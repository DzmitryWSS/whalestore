"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const prisma_module_1 = require("./prisma.module");
const app_controller_1 = require("./app.controller");
const app_service_1 = require("./app.service");
const file_module_1 = require("./file/file.module");
const auth_module_1 = require("./auth/auth.module");
const admin_module_1 = require("./admin/admin.module");
const users_module_1 = require("./users/users.module");
const config_1 = require("@nestjs/config");
const serve_static_1 = require("@nestjs/serve-static");
const blog_category_module_1 = require("./blog-category/blog-category.module");
const blog_module_1 = require("./blog/blog.module");
const blog_steps_module_1 = require("./blog-steps/blog-steps.module");
const condition_module_1 = require("./condition/condition.module");
const path = require("path");
const condition_module_2 = require("./color/condition.module");
const condition_module_3 = require("./memory/condition.module");
const condition_module_4 = require("./category/condition.module");
const condition_module_5 = require("./brand/condition.module");
const product_module_1 = require("./product/product.module");
const condition_module_6 = require("./product-model/condition.module");
const filtr_module_1 = require("./filtr/filtr.module");
const service_brand_module_1 = require("./service-brand/service-brand.module");
const service_model_module_1 = require("./service-model/service-model.module");
const service_module_1 = require("./service/service.module");
const banner_module_1 = require("./banner/banner.module");
const info_module_1 = require("./info/info.module");
const simtype_module_1 = require("./simtype/simtype.module");
const lead_module_1 = require("./lead/lead.module");
const settings_module_1 = require("./settings/settings.module");
const marketing_module_1 = require("./marketing/marketing.module");
const feedback_module_1 = require("./feedback/feedback.module");
const used_module_1 = require("./used/used.module");
const crm_module_1 = require("./crm/crm.module");
const pricing_module_1 = require("./pricing/pricing.module");
const exports_module_1 = require("./exports/exports.module");
const upload_module_1 = require("./upload/upload.module");
const pricelist_module_1 = require("./pricelist/pricelist.module");
const staff_module_1 = require("./staff/staff.module");
const sections_module_1 = require("./sections/sections.module");
const cache_module_1 = require("./cache/cache.module");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            prisma_module_1.PrismaModule,
            config_1.ConfigModule.forRoot({
                isGlobal: true,
                envFilePath: '.env',
            }),
            serve_static_1.ServeStaticModule.forRoot({
                rootPath: path.join(process.cwd(), 'uploads'),
                serveStaticOptions: {
                    index: false,
                    setHeaders: (res) => {
                        res.setHeader('X-Content-Type-Options', 'nosniff');
                        res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; sandbox");
                    },
                },
            }),
            file_module_1.FileModule,
            auth_module_1.AuthModule,
            admin_module_1.AdminModule,
            users_module_1.UsersModule,
            blog_category_module_1.BlogCategoryModule,
            blog_module_1.BlogModule,
            blog_steps_module_1.BlogStepsModule,
            condition_module_1.ConditionModule,
            condition_module_2.ColorModule,
            condition_module_3.MemoryModule,
            condition_module_4.CategoryModule,
            condition_module_5.BrandModule,
            product_module_1.ProductModule,
            condition_module_6.ProductModelModule,
            filtr_module_1.FiltrModule,
            service_brand_module_1.ServiceBrandModule,
            service_model_module_1.ServiceModelModule,
            service_module_1.ServiceModule,
            banner_module_1.BannerModule,
            info_module_1.InfoModule,
            simtype_module_1.SimtypeModule,
            lead_module_1.LeadModule,
            staff_module_1.StaffModule,
            sections_module_1.SectionsModule,
            cache_module_1.SiteCacheModule,
            settings_module_1.SettingsModule,
            marketing_module_1.MarketingModule,
            feedback_module_1.FeedbackModule,
            used_module_1.UsedModule,
            crm_module_1.CrmModule,
            pricing_module_1.PricingModule,
            exports_module_1.ExportsModule,
            upload_module_1.UploadModule,
            pricelist_module_1.PricelistModule,
        ],
        controllers: [app_controller_1.AppController],
        providers: [app_service_1.AppService],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map