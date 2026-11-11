"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.safeEqual = void 0;
const crypto_1 = require("crypto");
const safeEqual = (a, b) => {
    if (typeof a !== 'string' || typeof b !== 'string')
        return false;
    return (0, crypto_1.timingSafeEqual)((0, crypto_1.createHash)('sha256').update(a).digest(), (0, crypto_1.createHash)('sha256').update(b).digest());
};
exports.safeEqual = safeEqual;
//# sourceMappingURL=safe-equal.js.map