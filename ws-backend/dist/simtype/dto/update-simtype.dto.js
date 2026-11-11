"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateSimtypeDto = void 0;
const mapped_types_1 = require("@nestjs/mapped-types");
const create_simtype_dto_1 = require("./create-simtype.dto");
class UpdateSimtypeDto extends (0, mapped_types_1.PartialType)(create_simtype_dto_1.CreateSimtypeDto) {
}
exports.UpdateSimtypeDto = UpdateSimtypeDto;
//# sourceMappingURL=update-simtype.dto.js.map