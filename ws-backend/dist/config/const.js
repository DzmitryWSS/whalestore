"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaginationLimit = exports.PORT = exports.TokenExpirationTimes = exports.JWT_REFRESH_SECRET = exports.DEFAULT_PASSWORD = exports.API_PREFIX = void 0;
exports.API_PREFIX = 'api';
exports.DEFAULT_PASSWORD = process.env.DEFAULT_PASSWORD;
exports.JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET;
exports.TokenExpirationTimes = {
    access: '5m',
    refresh: '24h',
};
exports.PORT = process.env.PORT || 3001;
exports.PaginationLimit = {
    min: 10,
    max: 60,
};
//# sourceMappingURL=const.js.map