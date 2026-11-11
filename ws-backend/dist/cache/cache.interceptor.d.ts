import { CallHandler, ExecutionContext, NestInterceptor } from '@nestjs/common';
import { CacheService } from './cache.service';
export declare class CacheBustInterceptor implements NestInterceptor {
    private cache;
    constructor(cache: CacheService);
    intercept(ctx: ExecutionContext, next: CallHandler): import("rxjs").Observable<any>;
}
