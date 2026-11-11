import { SettingsService } from 'src/settings/settings.service';
import { LeadTelegramService } from './lead-telegram.service';
export declare class NotifyController {
    private settings;
    private tg;
    constructor(settings: SettingsService, tg: LeadTelegramService);
    test(): Promise<{
        ok: boolean;
    }>;
}
