"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isUserTokenPayload = exports.verifyAdminToken = exports.signAdminToken = exports.adminSecret = exports.USER_TOKEN_KIND = exports.ADMIN_TOKEN_KIND = void 0;
exports.ADMIN_TOKEN_KIND = 'admin';
exports.USER_TOKEN_KIND = 'user';
const adminSecret = () => {
    const base = process.env.ADMIN_JWT_SECRET || process.env.JWT_REFRESH_SECRET;
    if (!base)
        throw new Error('JWT secret is not configured');
    return `${base}-admin`;
};
exports.adminSecret = adminSecret;
const signAdminToken = (jwt, admin, expiresIn = '7d') => jwt.sign({ username: admin.username, sub: admin.id, role: admin.role, kind: exports.ADMIN_TOKEN_KIND }, { secret: (0, exports.adminSecret)(), expiresIn });
exports.signAdminToken = signAdminToken;
const verifyAdminToken = async (jwt, token) => {
    const payload = await jwt.verifyAsync(token, { secret: (0, exports.adminSecret)() });
    if (payload?.kind !== exports.ADMIN_TOKEN_KIND || typeof payload?.username !== 'string' || !payload.username) {
        throw new Error('Not an admin token');
    }
    return payload;
};
exports.verifyAdminToken = verifyAdminToken;
const isUserTokenPayload = (payload) => !!payload && payload.role === undefined && (payload.kind === undefined || payload.kind === exports.USER_TOKEN_KIND);
exports.isUserTokenPayload = isUserTokenPayload;
//# sourceMappingURL=admin-token.js.map