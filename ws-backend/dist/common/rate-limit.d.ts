import { CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
export declare const rateHit: (key: string, limit: number, windowMs: number, now?: number) => {
    ok: boolean;
    retryAfter: number;
};
export declare const resetRateLimits: () => void;
export type RateRule = {
    name: string;
    limit: number;
    windowSec: number;
    by: 'ip' | {
        body: string;
    };
};
export declare const RateLimit: (...rules: RateRule[]) => import("@nestjs/common").CustomDecorator<string>;
export declare class RateLimitGuard implements CanActivate {
    private reflector;
    constructor(reflector: Reflector);
    canActivate(ctx: ExecutionContext): boolean;
}
