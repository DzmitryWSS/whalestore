import { AuditService } from 'src/staff/audit.service';
import { SettingsService } from './settings.service';
export declare class SettingsController {
    private settings;
    private audit;
    constructor(settings: SettingsService, audit: AuditService);
    publicAll(): Promise<Record<string, any>>;
    publicOne(key: string): Promise<any>;
    one(key: string, req: any): Promise<any>;
    save(key: string, body: {
        value: any;
    }, req: any): Promise<import("@prisma/client/runtime/library").JsonValue>;
}
