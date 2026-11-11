"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.corsOrigin = exports.allowedOrigins = void 0;
const DEFAULTS = ['https://whalestore.ru', 'https://www.whalestore.ru', 'https://v2.whalestore.ru'];
const DEV = ['http://localhost:3000', 'http://127.0.0.1:3000', 'http://localhost:3001', 'http://127.0.0.1:3001'];
const norm = (o) => o.trim().replace(/\/+$/, '').toLowerCase();
const allowedOrigins = (env = process.env) => {
    const list = [...DEFAULTS, ...String(env.CORS_ORIGINS || '').split(',')];
    if (env.NODE_ENV !== 'production')
        list.push(...DEV);
    return new Set(list.map(norm).filter(Boolean));
};
exports.allowedOrigins = allowedOrigins;
const corsOrigin = (allowed = (0, exports.allowedOrigins)()) => (origin, cb) => cb(null, !origin || allowed.has(norm(origin)));
exports.corsOrigin = corsOrigin;
//# sourceMappingURL=cors.js.map