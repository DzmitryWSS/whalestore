"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateServiceModelDto = void 0;
const mapped_types_1 = require("@nestjs/mapped-types");
const create_service_model_dto_1 = require("./create-service-model.dto");
class UpdateServiceModelDto extends (0, mapped_types_1.PartialType)(create_service_model_dto_1.CreateServiceModelDto) {
}
exports.UpdateServiceModelDto = UpdateServiceModelDto;
//# sourceMappingURL=update-service-model.dto.js.map