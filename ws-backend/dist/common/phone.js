"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.normPhone = void 0;
const normPhone = (raw) => {
    let d = String(raw || '').replace(/\D/g, '');
    if (d.length === 11 && d[0] === '8')
        d = '7' + d.slice(1);
    if (d.length === 10)
        d = '7' + d;
    return d;
};
exports.normPhone = normPhone;
//# sourceMappingURL=phone.js.map