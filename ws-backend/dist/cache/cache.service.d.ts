import { OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { SettingsService } from 'src/settings/settings.service';
export declare const CACHE_SCOPES: Record<string, {
    title: string;
    hint: string;
}>;
export type CacheReason = 'manual' | 'auto' | 'night';
export declare class CacheService implements OnModuleInit, OnModuleDestroy {
    private settings;
    private log;
    private pending;
    private timer;
    private tick;
    constructor(settings: SettingsService);
    onModuleInit(): void;
    onModuleDestroy(): void;
    status(): Promise<{
        scopes: {
            title: string;
            hint: string;
            key: string;
        }[];
        last: any;
        log: any;
        nightHour: number;
        debounceSec: number;
        cdn: string;
    }>;
    schedule(scopes: string[]): void;
    private cdnKind;
    private purgeCdn;
    clear(scopes: string[] | undefined, reason: CacheReason, by: string): Promise<{
        at: string;
        by: string;
        reason: CacheReason;
        scopes: string[];
        ok: boolean;
        error: string;
        cdn: string;
    }>;
    private nightly;
}
