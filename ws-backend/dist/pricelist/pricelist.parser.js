"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.aliasMap = exports.norm = void 0;
exports.parsePricelist = parsePricelist;
const norm = (s) => String(s).toLowerCase().replace(/ё/g, 'е').replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, ' ').replace(/\s+/g, ' ').trim();
exports.norm = norm;
const BRANDS = /^(apple|samsung|google|xiaomi|sony|dyson|honor|huawei)\s+/;
const stripBrand = (n) => n.replace(BRANDS, '');
const aliasMap = (aliases = '') => {
    const m = {};
    String(aliases).split('\n').forEach(l => {
        const p = l.split('=');
        if (p.length < 2)
            return;
        const to = p[1].trim();
        p[0].split(',').forEach(a => { a = (0, exports.norm)(a); if (a)
            m[a] = to; });
    });
    return m;
};
exports.aliasMap = aliasMap;
const parsePrice = (t) => {
    const m = /(\d{1,3}(?:[ . ]\d{3})+|\d{4,7})\s*(?:₽|р\.?|руб\.?|rub)?\s*$/i.exec(t);
    return m ? +m[1].replace(/[ . ]/g, '') : 0;
};
const parseMem = (t) => {
    const m = /(?:^|\s)(\d{2,4})\s*(gb|гб)?(?=\s|$)|(?:^|\s)(1|2)\s*(tb|тб)(?=\s|$)/i.exec(t);
    if (!m)
        return '';
    if (m[3])
        return `${m[3]} ТБ`;
    const n = +m[1];
    return [64, 128, 256, 512].includes(n) ? `${n} ГБ` : '';
};
const memNum = (s) => { const m = String(s).toLowerCase().match(/(\d+)\s*(тб|tb)?/); return m ? (m[2] ? +m[1] * 1024 : +m[1]) : 0; };
function parsePricelist(text, products, opts = {}) {
    const al = (0, exports.aliasMap)(opts.aliases);
    const names = products.map(p => ({ p, n: [(0, exports.norm)(p.title), stripBrand((0, exports.norm)(p.title))].filter(x => x.length > 2) }));
    const matchProduct = (t) => {
        let best = null, bl = 0, bn = '';
        for (const { p, n } of names)
            for (const x of n)
                if (t.includes(x) && x.length > bl) {
                    best = p;
                    bl = x.length;
                    bn = x;
                }
        return { p: best, name: bn };
    };
    const matchColor = (p, t) => {
        const cs = [...new Set(p.variants.map(v => v.color).filter(Boolean))];
        let hit = '';
        cs.forEach(c => { if (t.includes((0, exports.norm)(c)) && c.length > hit.length)
            hit = c; });
        if (hit)
            return hit;
        for (const a in al)
            if (t.includes(a)) {
                const c2 = cs.find(c => (0, exports.norm)(c) === (0, exports.norm)(al[a]));
                if (c2)
                    return c2;
            }
        return '';
    };
    let ctx = null;
    const ESIM = /esim|🇺🇸|сша|us\b/i;
    const out = [];
    String(text).split('\n').forEach(raw => {
        const line = raw.trim();
        if (!line)
            return;
        const t = (0, exports.norm)(line).replace(/\b\d{1,2}[./]\d{1,2}[./]\d{2,4}\b/g, ' ').trim();
        let price = parsePrice(t.replace(/[—–-]\s*$/, ''));
        if (price < 300)
            price = 0;
        let { p, name } = matchProduct(t);
        if (!price) {
            if (p)
                ctx = { p, name, esim: ESIM.test(raw) };
            return;
        }
        let fromCtx = false;
        if (!p && /^\d/.test(t) && ctx) {
            p = ctx.p;
            name = ctx.name;
            fromCtx = true;
        }
        const rest = p ? t.replace(name, ' ') : t;
        const mem = parseMem(rest);
        const color = p ? matchColor(p, rest) : '';
        const esim = ESIM.test(raw) || (fromCtx && !!ctx?.esim);
        const row = { line, price: price + (opts.markup || 0), productId: p?.id ?? null, productTitle: p?.title || '', mem, color, esim, status: 'unk' };
        if (p) {
            const wantMem = memNum(mem || p.variants[0]?.mem || '');
            let v = p.variants.find(x => memNum(x.mem) === wantMem && (!color || x.color === color));
            if (!v && p.variants.length === 1 && !mem && !color)
                v = p.variants[0];
            if (!v)
                row.status = mem || !p.variants[0]?.mem ? 'new' : 'unk';
            else {
                row.variantId = v.id;
                const sim = esim ? v.sims.find(s => /esim/i.test(s.name) && s.price != null) : undefined;
                if (sim) {
                    row.simId = sim.id;
                    row.current = sim.price;
                }
                else
                    row.current = v.price;
                row.status = row.current === row.price && v.available ? 'same' : 'chg';
            }
        }
        out.push(row);
    });
    return out;
}
//# sourceMappingURL=pricelist.parser.js.map