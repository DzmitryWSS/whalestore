"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.clientIp = exports.resetClientIpWarning = exports.trustedProxyHops = void 0;
const common_1 = require("@nestjs/common");
const trustedProxyHops = (env = process.env) => {
    const n = Number(env.TRUST_PROXY_HOPS ?? 1);
    return Number.isInteger(n) && n >= 0 ? n : 1;
};
exports.trustedProxyHops = trustedProxyHops;
let warned = false;
const isLocal = (a) => /^(::1|127\.|::ffff:127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|fc|fd)/i.test(a);
const resetClientIpWarning = () => { warned = false; };
exports.resetClientIpWarning = resetClientIpWarning;
const clientIp = (req, hops = (0, exports.trustedProxyHops)()) => {
    const xff = String(req?.headers?.['x-forwarded-for'] || '').split(',').map((s) => s.trim()).filter(Boolean);
    if (hops > 0 && xff.length >= hops)
        return xff[xff.length - hops];
    const socket = String(req?.socket?.remoteAddress || req?.ip || 'unknown');
    if (hops > 0 && !warned && isLocal(socket)) {
        warned = true;
        new common_1.Logger('ClientIp').warn(`No X-Forwarded-For on a request from ${socket}: check "proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;" in nginx, or set TRUST_PROXY_HOPS=0 if nothing is in front of the API. Until then all visitors share one rate-limit counter.`);
    }
    return socket;
};
exports.clientIp = clientIp;
//# sourceMappingURL=client-ip.js.map