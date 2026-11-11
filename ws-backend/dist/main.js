"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const app_module_1 = require("./app.module");
const const_1 = require("./config/const");
const cookieParser = require("cookie-parser");
const common_1 = require("@nestjs/common");
const client_ip_1 = require("./common/client-ip");
const cors_1 = require("./common/cors");
const dns = require("dns");
try {
    dns.setDefaultResultOrder('ipv4first');
}
catch (e) {
}
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    app.enableCors({
        origin: (0, cors_1.corsOrigin)((0, cors_1.allowedOrigins)()),
        methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
        credentials: true,
    });
    app.useGlobalPipes(new common_1.ValidationPipe({
        transform: true,
        whitelist: true,
    }));
    app.use(cookieParser());
    app.setGlobalPrefix(const_1.API_PREFIX);
    new common_1.Logger('Bootstrap').log(`Client address: ${(0, client_ip_1.trustedProxyHops)()} trusted proxy hop(s) (TRUST_PROXY_HOPS); CORS origins: ${[...(0, cors_1.allowedOrigins)()].join(', ')}`);
    await app.listen(const_1.PORT);
}
bootstrap();
//# sourceMappingURL=main.js.map