"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Audit = exports.Section = void 0;
const common_1 = require("@nestjs/common");
const Section = (key, title) => (0, common_1.SetMetadata)('admin:section', { key, title: title || key });
exports.Section = Section;
const Audit = (message) => (0, common_1.SetMetadata)('admin:audit', message);
exports.Audit = Audit;
//# sourceMappingURL=staff.decorators.js.map