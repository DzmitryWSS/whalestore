"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateBlogStepDto = void 0;
const mapped_types_1 = require("@nestjs/mapped-types");
const create_blog_step_dto_1 = require("./create-blog-step.dto");
class UpdateBlogStepDto extends (0, mapped_types_1.PartialType)(create_blog_step_dto_1.CreateBlogStepDto) {
}
exports.UpdateBlogStepDto = UpdateBlogStepDto;
//# sourceMappingURL=update-blog-step.dto.js.map