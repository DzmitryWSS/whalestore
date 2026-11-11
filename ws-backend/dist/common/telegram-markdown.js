"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.md = void 0;
const md = (value, max = 300) => String(value ?? '')
    .replace(/[\u0000-\u001f\u007f]+/g, ' ')
    .trim()
    .slice(0, max)
    .replace(/([_*`\[\\])/g, '\\$1');
exports.md = md;
//# sourceMappingURL=telegram-markdown.js.map