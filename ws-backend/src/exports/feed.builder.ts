// Фид товаров: строки (одна строка = один вариант товара) и три формата выгрузки — CSV, XML, YML (Яндекс Маркет).
// Здесь нет Nest и Prisma: только данные → текст, чтобы это можно было проверить тестом.

export type FeedFormat = 'csv' | 'xml' | 'yml';
export const FEED_FORMATS: FeedFormat[] = ['csv', 'xml', 'yml'];

export const FEED_MIME: Record<FeedFormat, string> = {
  csv: 'text/csv; charset=utf-8',
  xml: 'application/xml; charset=utf-8',
  yml: 'application/xml; charset=utf-8',
};

export interface FeedConfig {
  on: boolean; // публичные ссылки на фид включены
  onlyAvailable: boolean; // только то, что есть в наличии
  categoryIds: number[]; // пусто = все разделы
  currency: 'RUR' | 'RUB'; // как писать рубль в YML
  delimiter: ';' | ','; // разделитель в CSV (; — Excel, , — Google Таблицы)
}

export const FEED_DEFAULTS: FeedConfig = { on: false, onlyAvailable: true, categoryIds: [], currency: 'RUR', delimiter: ';' };

// из сохранённых настроек или из запроса — всегда валидный конфиг
export const normalizeConfig = (raw: any, base: FeedConfig = FEED_DEFAULTS): FeedConfig => {
  const r = raw && typeof raw === 'object' ? raw : {};
  const ids = Array.isArray(r.categoryIds) ? r.categoryIds : base.categoryIds;
  return {
    on: typeof r.on === 'boolean' ? r.on : base.on,
    onlyAvailable: typeof r.onlyAvailable === 'boolean' ? r.onlyAvailable : base.onlyAvailable,
    categoryIds: [...new Set(ids.map(Number).filter((n: number) => Number.isInteger(n) && n > 0))] as number[],
    currency: r.currency === 'RUB' ? 'RUB' : r.currency === 'RUR' ? 'RUR' : base.currency,
    delimiter: r.delimiter === ',' ? ',' : r.delimiter === ';' ? ';' : base.delimiter,
  };
};

export interface RawProduct {
  id: number;
  title: string;
  slug: string;
  article?: string | null;
  description?: string | null;
  categoryId: number;
  category?: { id: number; name: string } | null;
  brand?: { name: string } | null;
}
export interface RawVariant {
  id: string;
  price: number;
  oldPrice?: number | null;
  isAvailable: boolean;
  description?: string | null;
  images?: unknown;
  memory?: { name: string } | null;
  color?: { name: string } | null;
  simType?: { name: string } | null;
  diagonal?: string | null;
  size?: string | null;
  // у телефонов цена зависит от SIM: eSIM и SIM + eSIM — отдельные позиции со своей ценой
  simTypes?: { id: string; simTypeId?: string | null; price?: number | null; simType?: { name: string } | null }[] | null;
}

export interface FeedRow {
  id: string;
  article: string;
  name: string;
  brand: string;
  category: string;
  categoryId: number;
  memory: string;
  color: string;
  sim: string;
  diagonal: string;
  size: string;
  price: number;
  oldPrice: number | null;
  available: boolean;
  url: string;
  pictures: string[];
  description: string;
}

export interface FeedCtx {
  site: string; // https://whalestore.ru
  shop: string; // название магазина
  currency: 'RUR' | 'RUB';
  delimiter: ';' | ',';
  now?: Date;
}

// ── общие помощники ─────────────────────────────────────────────

// символы, которых в XML быть не может
const BAD_XML = /[\u0000-\u0008\u000B\u000C\u000E-\u001F￾￿]/g;
const XML_ESC: Record<string, string> = { '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' };
export const xmlText = (s: unknown) => String(s ?? '').replace(BAD_XML, '').replace(/[<>&"']/g, c => XML_ESC[c]);
const cdata = (s: string) => `<![CDATA[${s.replace(BAD_XML, '').replace(/\]\]>/g, ']]]]><![CDATA[>')}]]>`;

// описание из админки может быть с HTML: оставляем чистый текст
export const cleanText = (s: unknown, max = 3000) =>
  String(s ?? '')
    .replace(/<br\s*\/?>|<\/p>|<\/li>|<\/div>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&lt;/gi, '<').replace(/&gt;/gi, '>').replace(/&quot;/gi, '"').replace(/&amp;/gi, '&')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);

const num = (n: number) => String(Math.round(Number(n) * 100) / 100);

// старая цена имеет смысл, только если скидка 5–95% (так требует Маркет)
export const validOld = (price: number, old?: number | null) => {
  if (!old || !(old > price) || !(price > 0)) return null;
  const d = (old - price) / old;
  return d >= 0.05 && d <= 0.95 ? old : null;
};

export const imageUrls = (images: unknown, api: string): string[] => {
  const out: string[] = [];
  for (const it of Array.isArray(images) ? images : []) {
    let p: any = typeof it === 'string' ? it : it && typeof it === 'object' ? (it as any).path : '';
    if (typeof p !== 'string') continue;
    p = p.trim().replace(/\\/g, '/');
    if (!p) continue;
    const low = p.toLowerCase();
    if (low.includes('avito')) continue; // фото для Авито — не для фида
    if (!low.startsWith('http') && !low.includes('.')) continue; // не картинка, а просто текст
    if (!/^https?:\/\//i.test(p)) p = `${api}/${p.replace(/^\/+/, '')}`;
    if (!out.includes(p)) out.push(p);
  }
  return out;
};

const has = (text: string, part: string) => !!part && text.toLowerCase().includes(part.toLowerCase());

export const toRow = (p: RawProduct, v: RawVariant, o: { site: string; api: string }, sim?: { id: string; simTypeId?: string | null; price?: number | null; name: string }): FeedRow => {
  const memory = v.memory?.name?.trim() || '';
  const color = v.color?.name?.trim() || '';
  const parts = [p.title.trim()];
  if (memory && !has(parts[0], memory)) parts.push(memory); // «iPhone 17 256 GB» не дублируем
  if (color && !has(parts[0], color)) parts.push(color);
  const simName = sim ? sim.name.trim() : v.simType?.name?.trim() || '';
  if (sim && simName && !has(parts.join(' '), simName)) parts.push(simName);
  return {
    id: sim ? `${v.id}:${sim.id}` : v.id,
    article: p.article?.trim() || '',
    name: parts.join(' '),
    brand: p.brand?.name?.trim() || '',
    category: p.category?.name?.trim() || '',
    categoryId: p.categoryId,
    memory,
    color,
    sim: simName,
    diagonal: v.diagonal?.trim() || '',
    size: v.size?.trim() || '',
    price: sim ? Number(sim.price) : Number(v.price),
    oldPrice: sim ? null : v.oldPrice ? Number(v.oldPrice) : null, // старая цена относится к цене варианта, а не к SIM
    available: !!v.isAvailable,
    url: `${o.site}/product/${encodeURIComponent(p.slug)}?variant=${encodeURIComponent(v.id)}${sim?.simTypeId ? `&sim=${encodeURIComponent(sim.simTypeId)}` : ''}`,
    pictures: imageUrls(v.images, o.api),
    description: cleanText(v.description || p.description),
  };
};

// Вариант → позиции фида. Если у варианта есть цены по типам SIM — каждый тип отдельной позицией со своей ценой
// («iPhone 18 Pro Max 256 ГБ Black eSIM» и «… SIM + eSIM»). Иначе — одна позиция с ценой варианта. Позиций без цены нет.
export const toRows = (p: RawProduct, v: RawVariant, o: { site: string; api: string }): FeedRow[] => {
  const sims = (v.simTypes || []).filter(s => Number(s.price) > 0 && s.simType?.name);
  if (sims.length) return sims.map(s => toRow(p, v, o, { id: s.id, simTypeId: s.simTypeId, price: s.price, name: s.simType!.name }));
  return Number(v.price) > 0 ? [toRow(p, v, o)] : [];
};

const categoriesOf = (rows: FeedRow[]) => {
  const m = new Map<number, string>();
  for (const r of rows) if (!m.has(r.categoryId)) m.set(r.categoryId, r.category || `Раздел ${r.categoryId}`);
  return [...m].map(([id, name]) => ({ id, name }));
};

const stamp = (d: Date) => d.toLocaleString('sv-SE', { timeZone: 'Europe/Moscow' }).slice(0, 16); // 2026-11-04 01:23

// ── CSV ─────────────────────────────────────────────────────────

const CSV_HEAD = ['id', 'article', 'name', 'brand', 'category', 'category_id', 'memory', 'color', 'sim', 'diagonal', 'size', 'price', 'old_price', 'currency', 'available', 'url', 'picture', 'pictures', 'description'];

// ячейка, которую Excel не примет за формулу (=, +, -, @ в начале), и с кавычками где нужно
const cell = (v: unknown, d: string) => {
  let s = String(v ?? '').replace(/\r?\n/g, ' ');
  if (/^[=+\-@\t]/.test(s) && !/^[+-]?\d+([.,]\d+)?$/.test(s)) s = `'${s}`;
  return new RegExp(`["${d}\\r\\n]`).test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export const toCsv = (rows: FeedRow[], ctx: FeedCtx) => {
  const d = ctx.delimiter;
  const lines = [CSV_HEAD.join(d)];
  for (const r of rows) {
    lines.push([
      r.id, r.article, r.name, r.brand, r.category, r.categoryId, r.memory, r.color, r.sim, r.diagonal, r.size,
      num(r.price), r.oldPrice ? num(r.oldPrice) : '', ctx.currency, r.available ? 'true' : 'false', r.url,
      r.pictures[0] || '', r.pictures.join('|'), r.description,
    ].map(c => cell(c, d)).join(d));
  }
  return '﻿' + lines.join('\r\n') + '\r\n'; // BOM — чтобы Excel не ломал кириллицу
};

// ── XML (свой простой формат) ───────────────────────────────────

export const toXml = (rows: FeedRow[], ctx: FeedCtx) => {
  const cats = categoriesOf(rows).map(c => `    <category id="${c.id}">${xmlText(c.name)}</category>`).join('\n');
  const items = rows.map(r => {
    const params = ([['Память', r.memory], ['Цвет', r.color], ['SIM', r.sim], ['Диагональ', r.diagonal], ['Размер', r.size]] as [string, string][])
      .filter(([, v]) => v).map(([k, v]) => `        <param name="${xmlText(k)}">${xmlText(v)}</param>`).join('\n');
    return `    <product id="${xmlText(r.id)}" available="${r.available}">
      <article>${xmlText(r.article)}</article>
      <name>${xmlText(r.name)}</name>
      <brand>${xmlText(r.brand)}</brand>
      <category_id>${r.categoryId}</category_id>
      <category>${xmlText(r.category)}</category>
      <price>${num(r.price)}</price>
${r.oldPrice ? `      <old_price>${num(r.oldPrice)}</old_price>\n` : ''}      <currency>${ctx.currency}</currency>
      <url>${xmlText(r.url)}</url>
      <pictures>${r.pictures.map(p => `<picture>${xmlText(p)}</picture>`).join('')}</pictures>
      <description>${xmlText(r.description)}</description>
${params ? `      <params>\n${params}\n      </params>\n` : ''}    </product>`;
  }).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<catalog date="${stamp(ctx.now || new Date())}">
  <shop>
    <name>${xmlText(ctx.shop)}</name>
    <url>${xmlText(ctx.site)}</url>
  </shop>
  <categories>
${cats}
  </categories>
  <products>
${items}
  </products>
</catalog>
`;
};

// ── YML (Яндекс Маркет, упрощённое описание предложения) ─────────

export const toYml = (rows: FeedRow[], ctx: FeedCtx) => {
  const cats = categoriesOf(rows).map(c => `      <category id="${c.id}">${xmlText(c.name)}</category>`).join('\n');
  const offers = rows.map(r => {
    const old = validOld(r.price, r.oldPrice);
    const params = ([['Память', r.memory], ['Цвет', r.color], ['SIM', r.sim], ['Диагональ', r.diagonal], ['Размер', r.size]] as [string, string][])
      .filter(([, v]) => v).map(([k, v]) => `        <param name="${xmlText(k)}">${xmlText(v)}</param>`).join('\n');
    return `      <offer id="${xmlText(r.id)}" available="${r.available}">
        <url>${xmlText(r.url)}</url>
        <price>${num(r.price)}</price>
${old ? `        <oldprice>${num(old)}</oldprice>\n` : ''}        <currencyId>${ctx.currency}</currencyId>
        <categoryId>${r.categoryId}</categoryId>
${r.pictures.slice(0, 10).map(p => `        <picture>${xmlText(p)}</picture>\n`).join('')}${r.brand ? `        <vendor>${xmlText(r.brand)}</vendor>\n` : ''}${r.article ? `        <vendorCode>${xmlText(r.article)}</vendorCode>\n` : ''}        <name>${xmlText(r.name)}</name>
${r.description ? `        <description>${cdata(r.description)}</description>\n` : ''}${params ? params + '\n' : ''}      </offer>`;
  }).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<yml_catalog date="${stamp(ctx.now || new Date())}">
  <shop>
    <name>${xmlText(ctx.shop)}</name>
    <company>${xmlText(ctx.shop)}</company>
    <url>${xmlText(ctx.site)}</url>
    <currencies>
      <currency id="${ctx.currency}" rate="1"/>
    </currencies>
    <categories>
${cats}
    </categories>
    <offers>
${offers}
    </offers>
  </shop>
</yml_catalog>
`;
};

export const renderFeed = (fmt: FeedFormat, rows: FeedRow[], ctx: FeedCtx) => (fmt === 'csv' ? toCsv(rows, ctx) : fmt === 'xml' ? toXml(rows, ctx) : toYml(rows, ctx));
