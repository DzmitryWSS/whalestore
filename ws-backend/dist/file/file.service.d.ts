export declare enum FileType {
    AUDIO = "audio",
    IMAGE = "image",
    VIDEO = "video",
    DOCUMENT = "document"
}
export declare class FileService {
    private readonly uploadsPath;
    createFile(type: FileType, file: any, opts?: {
        svg?: boolean;
    }): string;
    createFiles(type: FileType, file: any): Promise<string>;
    updateFile(type: FileType, file: any, oldFilePath: string): string;
    removeFile(filePath: string): void;
}
