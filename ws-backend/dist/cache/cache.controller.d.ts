import { CacheService } from './cache.service';
export declare class CacheController {
    private cache;
    constructor(cache: CacheService);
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
    clear(body: {
        scopes?: string[];
    }, req: any): Promise<{
        at: string;
        by: string;
        reason: import("./cache.service").CacheReason;
        scopes: string[];
        ok: boolean;
        error: string;
        cdn: string;
    }>;
}
