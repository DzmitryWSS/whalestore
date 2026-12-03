// Server-side check of an order total. The site (ws-f/lib/pricing.js) sends the amount it calculated; here the goods
// are priced again from the database with the same rules, so a customer cannot pay less by editing the request.
// Keep PAY_MARKUP / ROUND_STEP in sync with ws-f/lib/pricing.js.

export const ROUND_STEP = 10;
export const DOLYAMI = 'dolyami';
export const PAY_MARKUP: Record<string, number> = { cash: 0, qr: 12, card: 15, halva: 15, split: 15, [DOLYAMI]: 15 };
// methods that can be paid on the site through T-Bank acquiring (ws-f/lib/pricing.js: `online`)
export const ONLINE_PAY = ['card', 'qr', DOLYAMI];
// the catalog category of the ready-made accessories (table StaticAccessory) — same as ws-f/lib/accessories-data.js
export const STATIC_ACC_CATEGORY = 4;

// markups and rounding from the admin («Цены и оплата», setting `price`) over the defaults above — the same merge as mergePay in ws-f/lib/pricing.js
// dolyamiCategoryMarkup — «Долями по категориям» in the admin: { categoryId: % }; a category missing here takes markup.dolyami.
// It is not sent to the site (settings.keys toPublic): the site asks POST /lead/dolyami-quote for the final price.
export type PayConfig = { markup: Record<string, number>; step: number; dolyamiCategoryMarkup?: Record<string, number>; dolyamiEnabled?: boolean };
const has = (o: object, k: any) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);
export const validCategoryMarkup = (id: string, pct: unknown) => /^[1-9]\d*$/.test(id) && typeof pct === 'number' && Number.isFinite(pct) && pct >= 0 && pct <= 100;
export const DEFAULT_PAY: PayConfig = { markup: PAY_MARKUP, step: ROUND_STEP };
export const payConfig = (setting: any): PayConfig => {
  const markup: Record<string, number> = { ...PAY_MARKUP };
  for (const o of Array.isArray(setting?.pay) ? setting.pay : []) {
    const m = Number(o?.m);
    if (o && has(markup, o.k) && o.k !== 'cash' && Number.isFinite(m) && m >= 0) markup[o.k] = m;
  }
  const step = [1, 10, 100].includes(Number(setting?.round)) ? Number(setting.round) : ROUND_STEP;
  const dolyamiCategoryMarkup: Record<string, number> = {};
  const cats = setting?.dolyamiCategoryMarkup;
  if (cats && typeof cats === 'object' && !Array.isArray(cats)) {
    for (const [id, pct] of Object.entries(cats)) if (validCategoryMarkup(id, pct)) dolyamiCategoryMarkup[id] = pct as number;
  }
  const dolyamiEnabled = !Array.isArray(setting?.pay) || setting.pay.find((o: any) => o?.k === DOLYAMI)?.on !== false;
  return { markup, step, dolyamiCategoryMarkup, dolyamiEnabled };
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

export type DbVariant = { id: string; productId: number; isAvailable?: boolean; product?: { categoryId: number; isAvailable?: boolean }; price: number; simTypes: { id: string; price: number | null }[] };

// ready-made accessories of the site (table StaticAccessory): cart variant id "<slug>-v" -> cash price. Only active ones are loaded.
export type StaticPrices = Map<string, number>;
export const staticVariantId = (slug: string) => `${slug}-v`;
export const staticSlugOf = (variantId: string) => (/^acc-.+-v$/.test(variantId) ? variantId.slice(0, -2) : null);

export type PricedLine = { price: number; count: number; categoryId?: number };

// One cart line from payload.products -> unit price taken from trusted data only:
//  - a variant from the database (it must belong to the product named in the line; a SIM row's price wins when it has one);
//  - a ready-made accessory of the site (table StaticAccessory, loaded by the caller into `statics`).
// Anything else (unknown id, zero price, bad count) throws: the request prices are never used.
// requireAvailable (Долями): the variant and its product must be in stock and the SIM row must exist.
export const priceLine = (line: any, variants: Map<string, DbVariant>, statics: StaticPrices = new Map(), requireAvailable = false): PricedLine => {
  const count = Math.floor(Number(line?.count));
  if (!Number.isFinite(count) || count < 1 || count > 99) throw new RangeError('count');
  const id = String(line?.selectedVariant?.id ?? '');
  const dbv = variants.get(id);
  let price = 0;
  let categoryId = dbv?.product?.categoryId;
  if (dbv) {
    if (dbv.productId !== Number(line?.product?.id)) throw new RangeError('variant of another product');
    const sim = dbv.simTypes.find((s) => s.id === String(line?.selectedSimtype?.id ?? ''));
    if (requireAvailable && (dbv.isAvailable === false || dbv.product?.isAvailable === false || (line?.selectedSimtype?.id != null && !sim))) {
      throw new RangeError('unavailable variant or unknown SIM');
    }
    price = pos(sim?.price) || pos(dbv.price);
  } else if (statics.has(id)) {
    price = statics.get(id)!;
    categoryId = STATIC_ACC_CATEGORY;
  }
  if (!price) throw new RangeError('no trusted price');
  return categoryId === undefined ? { price, count } : { price, count, categoryId };
};

export const payKey = (payload: any, cfg: PayConfig = DEFAULT_PAY) => {
  const k = String(payload?.payment?.method ?? 'cash');
  return has(cfg.markup, k) ? k : 'cash';
};

// goods total the customer must pay for in the chosen payment method (before promo, points and certificate)
export const expectedGoods = (lines: PricedLine[], pay: string, cfg: PayConfig = DEFAULT_PAY) => {
  if (pay === DOLYAMI) {
    // Долями: markup of the line's category (or the general one). Lines with the same rate are summed first,
    // so splitting the cart into lines does not change the rounding.
    const groups = new Map<number, number>();
    for (const l of lines) {
      const own = l.categoryId === undefined ? undefined : cfg.dolyamiCategoryMarkup?.[String(l.categoryId)];
      const rate = own ?? cfg.markup[DOLYAMI] ?? 0;
      groups.set(rate, (groups.get(rate) ?? 0) + l.price * l.count);
    }
    return [...groups].reduce((sum, [rate, cash]) => sum + markupPrice(cash, rate, cfg.step), 0);
  }
  const cash = lines.reduce((t, l) => t + l.price * l.count, 0);
  return markupPrice(cash, cfg.markup[pay] ?? 0, cfg.step);
};

// the amount the customer is paying + everything that reduces the order (points, promo, certificate) must cover the goods.
// Services and delivery only add to the total, so they never make this fail. A few rubles of tolerance for rounding.
export const coversGoods = (paid: number, reductions: number, goods: number, tolerance = ROUND_STEP) => pos(paid) + pos(reductions) + tolerance >= goods;
