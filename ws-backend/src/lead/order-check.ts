// Server-side check of an order total. The site (ws-f/lib/pricing.js) sends the amount it calculated; here the goods
// are priced again from the database with the same rules, so a customer cannot pay less by editing the request.
// Keep PAY_MARKUP / ROUND_STEP in sync with ws-f/lib/pricing.js.

import { STATIC_ACCESSORY_PRICES } from './static-accessories';

export const ROUND_STEP = 10;
export const PAY_MARKUP: Record<string, number> = { cash: 0, qr: 12, card: 15, halva: 15, split: 15, plait: 15 };

// markups and rounding from the admin («Цены и оплата», setting `price`) over the defaults above — the same merge as mergePay in ws-f/lib/pricing.js
export type PayConfig = { markup: Record<string, number>; step: number };
export const DEFAULT_PAY: PayConfig = { markup: PAY_MARKUP, step: ROUND_STEP };
export const payConfig = (setting: any): PayConfig => {
  const markup: Record<string, number> = { ...PAY_MARKUP };
  for (const o of Array.isArray(setting?.pay) ? setting.pay : []) {
    const m = Number(o?.m);
    if (o && o.k in markup && o.k !== 'cash' && Number.isFinite(m) && m >= 0) markup[o.k] = m;
  }
  const step = [1, 10, 100].includes(Number(setting?.round)) ? Number(setting.round) : ROUND_STEP;
  return { markup, step };
};

const pos = (v: any) => {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : 0;
};

// cash price + pct %, rounded up to ROUND_STEP (integer-safe, same as the site)
export const markupPrice = (cash: number, pct: number, step: number = ROUND_STEP) => {
  const n = pos(cash);
  if (!n) return 0;
  if (!pct) return n;
  return Math.ceil(Number(((n * (100 + pct)) / (100 * step)).toFixed(6))) * step;
};

export type DbVariant = { id: string; productId: number; price: number; simTypes: { id: string; price: number | null }[] };

export type PricedLine = { price: number; count: number };

// One cart line from payload.products -> unit price taken from trusted data only:
//  - a variant from the database (it must belong to the product named in the line; a SIM row's price wins when it has one);
//  - a static accessory of the site, priced from STATIC_ACCESSORY_PRICES.
// Anything else (unknown id, zero price, bad count) throws: the request prices are never used.
export const priceLine = (line: any, variants: Map<string, DbVariant>): PricedLine => {
  const count = Math.floor(Number(line?.count));
  if (!Number.isFinite(count) || count < 1 || count > 99) throw new RangeError('count');
  const id = String(line?.selectedVariant?.id ?? '');
  const dbv = variants.get(id);
  let price = 0;
  if (dbv) {
    if (dbv.productId !== Number(line?.product?.id)) throw new RangeError('variant of another product');
    const sim = dbv.simTypes.find((s) => s.id === String(line?.selectedSimtype?.id ?? ''));
    price = pos(sim?.price) || pos(dbv.price);
  } else if (Object.prototype.hasOwnProperty.call(STATIC_ACCESSORY_PRICES, id)) {
    price = STATIC_ACCESSORY_PRICES[id];
  }
  if (!price) throw new RangeError('no trusted price');
  return { price, count };
};

export const payKey = (payload: any, cfg: PayConfig = DEFAULT_PAY) => {
  const k = String(payload?.payment?.method ?? 'cash');
  return k in cfg.markup ? k : 'cash';
};

// goods total the customer must pay for in the chosen payment method (before promo, points and certificate)
export const expectedGoods = (lines: PricedLine[], pay: string, cfg: PayConfig = DEFAULT_PAY) => {
  const cash = lines.reduce((t, l) => t + l.price * l.count, 0);
  return markupPrice(cash, cfg.markup[pay] ?? 0, cfg.step);
};

// the amount the customer is paying + everything that reduces the order (points, promo, certificate) must cover the goods.
// Services and delivery only add to the total, so they never make this fail. A few rubles of tolerance for rounding.
export const coversGoods = (paid: number, reductions: number, goods: number, tolerance = ROUND_STEP) => pos(paid) + pos(reductions) + tolerance >= goods;
