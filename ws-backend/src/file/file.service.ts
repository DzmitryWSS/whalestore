import { BadRequestException, HttpException, HttpStatus, Injectable, PayloadTooLargeException } from '@nestjs/common';
import { detectImage, unsafeSvgReason } from './file-type';
import { MAX_IMAGE_BYTES } from './upload-limits';

import * as path from 'path';
import * as uuid from 'uuid';
import * as fs from 'fs';
import { join, resolve } from 'path';
import { existsSync } from 'fs';

export enum FileType {
    AUDIO = 'audio',
    IMAGE = 'image',
    VIDEO = 'video',
    DOCUMENT = 'document',
}
@Injectable()
export class FileService {
    private readonly uploadsPath = path.join(process.cwd(), 'uploads');

    // Images are checked by what they contain: JPEG / PNG / GIF / WebP / AVIF always, SVG only where the caller allows it
    // (category icons and banners are SVG) and only without scripts or external references. The stored name and extension come from the
    // detected type, never from the client's file name, so a ".html" or ".php" can not be stored under an image folder.
    createFile(type: FileType, file, opts: { svg?: boolean } = {}): string {
        try {
            let fileExtension: string;
            if (type === FileType.IMAGE) {
                const buf: Buffer = file?.buffer;
                if (!Buffer.isBuffer(buf) || !buf.length) throw new BadRequestException('Пустой файл');
                if (buf.length > MAX_IMAGE_BYTES) throw new PayloadTooLargeException('Файл слишком большой');
                const kind = detectImage(buf);
                if (!kind || (kind.ext === 'svg' && !opts.svg)) throw new BadRequestException('Допустимы изображения JPG, PNG, GIF, WebP и AVIF');
                if (kind.ext === 'svg' && unsafeSvgReason(buf)) throw new BadRequestException('SVG содержит скрипты или внешние ссылки');
                fileExtension = kind.ext;
            } else {
                fileExtension = String(file.originalname || '').split('.').pop()!.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 8) || 'bin';
            }
            const fileName = uuid.v4() + '.' + fileExtension;
            const filePath = path.join(this.uploadsPath, type);

            if (!fs.existsSync(filePath)) {
                fs.mkdirSync(filePath, { recursive: true });
            }

            fs.writeFileSync(path.join(filePath, fileName), file.buffer);
            return path.join(type, fileName);
        } catch (e) {
            if (e instanceof HttpException) throw e;
            throw new HttpException(e.message, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    async createFiles(type: FileType, file: any): Promise<string> {
        return this.createFile(type, file); // optional: yoki kodni ajratib yozsangiz ham bo'ladi
    }

    updateFile(type: FileType, file, oldFilePath: string): string {
        try {
            if (oldFilePath) {
                const fullPath = path.join(this.uploadsPath, oldFilePath);
                if (fs.existsSync(fullPath)) {
                    fs.unlinkSync(fullPath);
                }
            }
            return this.createFile(type, file);
        } catch (e) {
            throw new HttpException(e.message, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    removeFile(filePath: string): void {
        try {
            const fullPath = path.join(this.uploadsPath, filePath);
            if (fs.existsSync(fullPath)) {
                fs.unlinkSync(fullPath);
            } else {
                throw new Error(`Fayl topilmadi: ${filePath}`);
            }
        } catch (e) {
            throw new HttpException(`Faylni o'chirishda xato: ${e.message}`, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
}