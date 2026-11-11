import { Global, Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { CacheBustInterceptor } from './cache.interceptor';
import { CacheController } from './cache.controller';
import { CacheService } from './cache.service';

@Global()
@Module({
  controllers: [CacheController],
  providers: [CacheService, { provide: APP_INTERCEPTOR, useClass: CacheBustInterceptor }],
  exports: [CacheService],
})
export class SiteCacheModule { }
