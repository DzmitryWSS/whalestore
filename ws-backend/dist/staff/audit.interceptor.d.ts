import { CallHandler, ExecutionContext, NestInterceptor } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuditService } from './audit.service';
export declare class AuditInterceptor implements NestInterceptor {
    private audit;
    private reflector;
    constructor(audit: AuditService, reflector: Reflector);
    intercept(ctx: ExecutionContext, next: CallHandler): import("rxjs").Observable<any>;
}
