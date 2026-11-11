"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MANY_FILES = exports.ONE_FILE = exports.MAX_IMAGE_BYTES = void 0;
exports.MAX_IMAGE_BYTES = 15 * 1024 * 1024;
exports.ONE_FILE = { fileSize: exports.MAX_IMAGE_BYTES, files: 4 };
exports.MANY_FILES = { fileSize: exports.MAX_IMAGE_BYTES, files: 300 };
//# sourceMappingURL=upload-limits.js.map