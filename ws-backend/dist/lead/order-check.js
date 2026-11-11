"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.coversGoods = exports.expectedGoods = exports.payKey = exports.priceLine = exports.markupPrice = exports.PAY_MARKUP = exports.ROUND_STEP = void 0;
const static_accessories_1 = require("./static-accessories");
exports.ROUND_STEP = 10;
exports.PAY_MARKUP = { cash: 0, qr: 12, card: 15, halva: 15, split: 15, plait: 15 };
const pos = (v) => {
    const n = Number(v);
    return Number.isFinite(n) && n > 0 ? n : 0;
};
const markupPrice = (cash, pct) => {
    const n = pos(cash);
    if (!n)
        return 0;
    if (!pct)
        return n;
    return Math.ceil(Number(((n * (100 + pct)) / (100 * exports.ROUND_STEP)).toFixed(6))) * exports.ROUND_STEP;
};
exports.markupPrice = markupPrice;
const priceLine = (line, variants) => {
    const count = Math.floor(Number(line?.count));
    if (!Number.isFinite(count) || count < 1 || count > 99)
        throw new RangeError('count');
    const id = String(line?.selectedVariant?.id ?? '');
    const dbv = variants.get(id);
    let price = 0;
    if (dbv) {
        if (dbv.productId !== Number(line?.product?.id))
            throw new RangeError('variant of another product');
        const sim = dbv.simTypes.find((s) => s.id === String(line?.selectedSimtype?.id ?? ''));
        price = pos(sim?.price) || pos(dbv.price);
    }
    else if (Object.prototype.hasOwnProperty.call(static_accessories_1.STATIC_ACCESSORY_PRICES, id)) {
        price = static_accessories_1.STATIC_ACCESSORY_PRICES[id];
    }
    if (!price)
        throw new RangeError('no trusted price');
    return { price, count };
};
exports.priceLine = priceLine;
const payKey = (payload) => {
    const k = String(payload?.payment?.method ?? 'cash');
    return k in exports.PAY_MARKUP ? k : 'cash';
};
exports.payKey = payKey;
const expectedGoods = (lines, pay) => {
    const cash = lines.reduce((t, l) => t + l.price * l.count, 0);
    return (0, exports.markupPrice)(cash, exports.PAY_MARKUP[pay] ?? 0);
};
exports.expectedGoods = expectedGoods;
const coversGoods = (paid, reductions, goods, tolerance = exports.ROUND_STEP) => pos(paid) + pos(reductions) + tolerance >= goods;
exports.coversGoods = coversGoods;
//# sourceMappingURL=order-check.js.map