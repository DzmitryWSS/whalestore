import { FileService } from 'src/file/file.service';
export declare class UploadController {
    private files;
    constructor(files: FileService);
    image(file: any): {
        path: string;
    };
}
