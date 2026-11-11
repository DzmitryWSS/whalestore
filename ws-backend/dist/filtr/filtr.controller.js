"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FiltrController = void 0;
const common_1 = require("@nestjs/common");
const filtr_service_1 = require("./filtr.service");
let FiltrController = class FiltrController {
    constructor(filtrService) {
        this.filtrService = filtrService;
    }
    async filterProducts(body) {
        return this.filtrService.filterProducts(body);
    }
    async getFilterData(slug, modelId, brandId) {
        const mId = modelId ? Number(modelId) : undefined;
        const bId = brandId ? Number(brandId) : undefined;
        return this.filtrService.getFilterData(slug, Number.isFinite(mId) ? mId : undefined, Number.isFinite(bId) ? bId : undefined);
    }
    async getBrandsAndModelsByCategory(categoryId) {
        return this.filtrService.getBrandsAndModelsByCategory(Number(categoryId));
    }
    async getBestOffers() {
        return this.filtrService.getBestOffers();
    }
    async isHasProduct(slug) {
        return this.filtrService.isHasProduct(slug);
    }
    async cleanAllSimTypeIdProducts() {
        return this.filtrService.cleanAllSimTypeIdProducts();
    }
    async filtrByVarianstSimTypeProducts(simtypeId) {
        return this.filtrService.filtrByVarianstSimTypeProducts(simtypeId);
    }
};
exports.FiltrController = FiltrController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], FiltrController.prototype, "filterProducts", null);
__decorate([
    (0, common_1.Get)('filter-data/:slug'),
    __param(0, (0, common_1.Param)('slug')),
    __param(1, (0, common_1.Query)('modelId')),
    __param(2, (0, common_1.Query)('brandId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", Promise)
], FiltrController.prototype, "getFilterData", null);
__decorate([
    (0, common_1.Get)('brands-and-models-by-category/:categoryId'),
    __param(0, (0, common_1.Param)('categoryId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], FiltrController.prototype, "getBrandsAndModelsByCategory", null);
__decorate([
    (0, common_1.Get)('best-offers'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], FiltrController.prototype, "getBestOffers", null);
__decorate([
    (0, common_1.Get)('is-has-product/:slug'),
    __param(0, (0, common_1.Param)('slug')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], FiltrController.prototype, "isHasProduct", null);
__decorate([
    (0, common_1.Get)('clean-all-sim-type-id-products'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], FiltrController.prototype, "cleanAllSimTypeIdProducts", null);
__decorate([
    (0, common_1.Get)('filtr-by-varianst-sim-type-products/:simtypeId'),
    __param(0, (0, common_1.Param)('simtypeId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], FiltrController.prototype, "filtrByVarianstSimTypeProducts", null);
exports.FiltrController = FiltrController = __decorate([
    (0, common_1.Controller)('filtr'),
    __metadata("design:paramtypes", [filtr_service_1.FiltrService])
], FiltrController);
//# sourceMappingURL=filtr.controller.js.map