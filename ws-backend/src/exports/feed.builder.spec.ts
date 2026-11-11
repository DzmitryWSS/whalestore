import { cleanText, FEED_DEFAULTS, imageUrls, normalizeConfig, renderFeed, toRow, toRows, validOld, xmlText } from './feed.builder';

const o = { site: 'https://whalestore.ru', api: 'https://api.whalestore.ru' };
const ctx = (over: any = {}) => ({ site: o.site, shop: 'Whale Store', currency: 'RUR' as const, delimiter: ';' as const, now: new Date('2026-11-03T22:23:00Z'), ...over });

const product = { id: 1, title: 'iPhone 17 256 GB', slug: 'iphone-17', article: 'A-1', description: '<p>Новый &amp; быстрый</p>', categoryId: 3, category: { id: 3, name: 'Смартфоны' }, brand: { name: 'Apple' } };
const variant = { id: 'v-1', price: 100000, oldPrice: 110000, isAvailable: true, images: [{ path: 'image/a.png' }, { path: 'image/avito-1.jpg' }, { path: 'нет картинки' }, 'https://cdn.x/b.jpg', { path: '/image/a.png' }], memory: { name: '256 GB' }, color: { name: 'Black' }, simType: { name: 'eSIM' } };

describe('feed rows', () => {
  const r = toRow(product, variant, o);
  it('builds the offer name without repeating memory that is already in the title', () => expect(r.name).toBe('iPhone 17 256 GB Black'));
  it('links to the exact variant', () => expect(r.url).toBe('https://whalestore.ru/product/iphone-17?variant=v-1'));
  it('keeps photos: absolute urls, no avito, no plain text, no duplicates', () => expect(r.pictures).toEqual(['https://api.whalestore.ru/image/a.png', 'https://cdn.x/b.jpg']));
  it('turns the html description into text', () => expect(r.description).toBe('Новый & быстрый'));
  it('imageUrls tolerates garbage', () => expect(imageUrls(null, o.api)).toEqual([]));
});

describe('csv', () => {
  const csv = renderFeed('csv', [toRow(product, variant, o), toRow({ ...product, title: '=HYPERLINK("x")' }, { ...variant, id: 'v-2' }, o)], ctx());
  it('starts with BOM and has a header', () => { expect(csv.charCodeAt(0)).toBe(0xfeff); expect(csv).toContain('id;article;name;brand'); });
  it('uses ; and CRLF', () => expect(csv.split('\r\n').length).toBe(4)); // header + 2 rows + trailing
  it('does not let a cell turn into an Excel formula and doubles quotes', () => expect(csv).toContain(`"'=HYPERLINK(""x"") 256 GB Black"`));
  it('can use a comma delimiter', () => expect(renderFeed('csv', [toRow(product, variant, o)], ctx({ delimiter: ',' }))).toContain('id,article,name,brand'));
});

describe('yml', () => {
  const rows = [toRow(product, variant, o), toRow({ ...product, id: 2, slug: 'x' }, { ...variant, id: 'v-2', oldPrice: 100500, isAvailable: false }, o)];
  const yml = renderFeed('yml', rows, ctx());
  it('has the Yandex Market skeleton and Moscow date', () => {
    expect(yml).toContain('<yml_catalog date="2026-11-04 01:23">');
    expect(yml).toContain('<currency id="RUR" rate="1"/>');
    expect(yml).toContain('<category id="3">Смартфоны</category>');
  });
  it('lists every category once', () => expect(yml.match(/<category id=/g)?.length).toBe(1));
  it('writes oldprice only for a real discount (5–95%)', () => { expect(yml).toContain('<oldprice>110000</oldprice>'); expect(yml).not.toContain('<oldprice>100500</oldprice>'); });
  it('marks availability and puts params', () => { expect(yml).toContain('available="true"'); expect(yml).toContain('available="false"'); expect(yml).toContain('<param name="SIM">eSIM</param>'); });
  it('keeps the description safe inside CDATA', () => expect(renderFeed('yml', [toRow({ ...product, description: 'a ]]> b' }, variant, o)], ctx())).toContain(']]]]><![CDATA[>'));
});

describe('xml', () => {
  it('escapes markup and drops illegal characters', () => {
    const xml = renderFeed('xml', [toRow({ ...product, title: 'A & <B>\u0001' }, variant, o)], ctx());
    expect(xml).toContain('A &amp; &lt;B&gt;');
    expect(xml).not.toContain('\u0001');
    expect(xml.startsWith('<?xml')).toBe(true);
  });
  it('xmlText handles quotes', () => expect(xmlText(`"'`)).toBe('&quot;&apos;'));
});

describe('helpers', () => {
  it('validOld', () => { expect(validOld(100, 104)).toBeNull(); expect(validOld(100, 120)).toBe(120); expect(validOld(100, 90)).toBeNull(); expect(validOld(1, 100)).toBeNull(); });
  it('cleanText cuts long text', () => expect(cleanText('x'.repeat(5000)).length).toBe(3000));
  it('normalizeConfig fixes bad input and keeps defaults', () => {
    expect(normalizeConfig(null)).toEqual(FEED_DEFAULTS);
    expect(normalizeConfig({ categoryIds: ['2', 'x', 2, -1], currency: 'USD', delimiter: '|', on: 'yes' })).toEqual({ ...FEED_DEFAULTS, categoryIds: [2] });
    expect(normalizeConfig({ on: true, onlyAvailable: false, currency: 'RUB', delimiter: ',' })).toEqual({ on: true, onlyAvailable: false, categoryIds: [], currency: 'RUB', delimiter: ',' });
  });
});

describe('rows per SIM type', () => {
  const phone = { ...product, title: 'Apple iPhone 18 Pro Max', slug: 'iphone-18-pro-max' };
  const v = { ...variant, id: 'v-9', price: 126690, oldPrice: 140000, simType: null, memory: { name: '256 гб' }, color: { name: 'Black' }, simTypes: [
    { id: 's-1', simTypeId: 't-esim', price: 125100, simType: { name: 'eSIM' } },
    { id: 's-2', simTypeId: 't-both', price: 128600, simType: { name: 'SIM+eSIM' } },
    { id: 's-3', simTypeId: 't-zero', price: 0, simType: { name: 'Nano-SIM' } },
  ] };
  const rows = toRows(phone, v as any, o);
  it('gives one position per SIM type with its own price, and skips a SIM without price', () => expect(rows.map(r => [r.sim, r.price])).toEqual([['eSIM', 125100], ['SIM+eSIM', 128600]]));
  it('writes the SIM into the name and keeps positions apart by id', () => { expect(rows[1].name).toBe('Apple iPhone 18 Pro Max 256 гб Black SIM+eSIM'); expect(new Set(rows.map(r => r.id)).size).toBe(2); });
  it('links to the exact SIM and does not borrow the variant old price', () => { expect(rows[0].url).toBe('https://whalestore.ru/product/iphone-18-pro-max?variant=v-9&sim=t-esim'); expect(rows[0].oldPrice).toBeNull(); });
  it('a variant without SIM prices stays one position with its price; without any price it is dropped', () => {
    expect(toRows(product, variant, o)).toHaveLength(1);
    expect(toRows(product, { ...variant, price: 0 }, o)).toHaveLength(0);
  });
});
