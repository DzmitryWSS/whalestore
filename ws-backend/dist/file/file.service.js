"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FileService = exports.FileType = void 0;
const common_1 = require("@nestjs/common");
const file_type_1 = require("./file-type");
const upload_limits_1 = require("./upload-limits");
const path = require("path");
const uuid = require("uuid");
const fs = require("fs");
var FileType;
(function (FileType) {
    FileType["AUDIO"] = "audio";
    FileType["IMAGE"] = "image";
    FileType["VIDEO"] = "video";
    FileType["DOCUMENT"] = "document";
})(FileType || (exports.FileType = FileType = {}));
let FileService = class FileService {
    constructor() {
        this.uploadsPath = path.join(process.cwd(), 'uploads');
    }
    createFile(type, file, opts = {}) {
        try {
            let fileExtension;
            if (type === FileType.IMAGE) {
                const buf = file?.buffer;
                if (!Buffer.isBuffer(buf) || !buf.length)
                    throw new common_1.BadRequestException('Пустой файл');
                if (buf.length > upload_limits_1.MAX_IMAGE_BYTES)
                    throw new common_1.PayloadTooLargeException('Файл слишком большой');
                const kind = (0, file_type_1.detectImage)(buf);
                if (!kind || (kind.ext === 'svg' && !opts.svg))
                    throw new common_1.BadRequestException('Допустимы изображения JPG, PNG, GIF, WebP и AVIF');
                if (kind.ext === 'svg' && (0, file_type_1.unsafeSvgReason)(buf))
                    throw new common_1.BadRequestException('SVG содержит скрипты или внешние ссылки');
                fileExtension = kind.ext;
            }
            else {
                fileExtension = String(file.originalname || '').split('.').pop().toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 8) || 'bin';
            }
            const fileName = uuid.v4() + '.' + fileExtension;
            const filePath = path.join(this.uploadsPath, type);
            if (!fs.existsSync(filePath)) {
                fs.mkdirSync(filePath, { recursive: true });
            }
            fs.writeFileSync(path.join(filePath, fileName), file.buffer);
            return path.join(type, fileName);
        }
        catch (e) {
            if (e instanceof common_1.HttpException)
                throw e;
            throw new common_1.HttpException(e.message, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async createFiles(type, file) {
        return this.createFile(type, file);
    }
    updateFile(type, file, oldFilePath) {
        try {
            if (oldFilePath) {
                const fullPath = path.join(this.uploadsPath, oldFilePath);
                if (fs.existsSync(fullPath)) {
                    fs.unlinkSync(fullPath);
                }
            }
            return this.createFile(type, file);
        }
        catch (e) {
            throw new common_1.HttpException(e.message, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    removeFile(filePath) {
        try {
            const fullPath = path.join(this.uploadsPath, filePath);
            if (fs.existsSync(fullPath)) {
                fs.unlinkSync(fullPath);
            }
            else {
                throw new Error(`Fayl topilmadi: ${filePath}`);
            }
        }
        catch (e) {
            throw new common_1.HttpException(`Faylni o'chirishda xato: ${e.message}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
};
exports.FileService = FileService;
exports.FileService = FileService = __decorate([
    (0, common_1.Injectable)()
], FileService);
//# sourceMappingURL=file.service.js.map