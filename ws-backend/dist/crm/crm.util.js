"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.rowOf = exports.parseLines = exports.leadNo = exports.orderNo = exports.ORDER_STEPS = exports.digits = void 0;
const digits = (p) => {
    let d = String(p || '').replace(/\D/g, '');
    if (d.length === 11 && d[0] === '8')
        d = '7' + d.slice(1);
    if (d.length === 10)
        d = '7' + d;
    return d;
};
exports.digits = digits;
exports.ORDER_STEPS = ['Новый', 'Подтверждён', 'Собран', 'В пути', 'Выдан'];
const orderNo = (n) => `WS-${1000 + n}`;
exports.orderNo = orderNo;
const leadNo = (n) => `L-${1000 + n}`;
exports.leadNo = leadNo;
const parseLines = (rows) => {
    const raw = String((rows || []).find(r => r.k === 'Товары')?.v || '');
    return raw.split('\n').filter(Boolean).map(line => {
        const m = line.match(/^(.*?) — (\d+) × ([\d\s ]+) ₽/);
        if (!m)
            return { name: line, qty: 1, price: 0, imei: '' };
        return { name: m[1], qty: +m[2], price: +m[3].replace(/\D/g, ''), imei: '' };
    });
};
exports.parseLines = parseLines;
const rowOf = (rows, k) => String((rows || []).find(r => r.k === k)?.v || '');
exports.rowOf = rowOf;
//# sourceMappingURL=crm.util.js.map