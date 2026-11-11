import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { API_PREFIX, PORT } from './config/const';
import * as cookieParser from 'cookie-parser';
import { Logger, ValidationPipe } from '@nestjs/common';
import { trustedProxyHops } from './common/client-ip';
import { allowedOrigins, corsOrigin } from './common/cors';


import * as dns from 'dns';

// Force IPv4 first to prevent IPv6 ETIMEDOUT (AggregateError) on Linux VPS connecting to external APIs (e.g. Telegram)
try {
  dns.setDefaultResultOrder('ipv4first');
} catch (e) {
  // Ignore if unsupported
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors({
    origin: corsOrigin(allowedOrigins()), // explicit allowlist (see common/cors.ts); CORS_ORIGINS adds more
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
  });
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true, // string → boolean/number/date qilib beradi
      whitelist: true,
    }),
  );
  app.use(cookieParser());
  app.setGlobalPrefix(API_PREFIX);
  new Logger('Bootstrap').log(`Client address: ${trustedProxyHops()} trusted proxy hop(s) (TRUST_PROXY_HOPS); CORS origins: ${[...allowedOrigins()].join(', ')}`);
  await app.listen(PORT);
}
bootstrap();