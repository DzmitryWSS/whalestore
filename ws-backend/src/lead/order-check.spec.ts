import { coversGoods, expectedGoods, markupPrice, payKey, priceLine, DbVariant } from './order-check';

const db = new Map<string, DbVariant>([
  ['v1', { id: 'v1', productId: 7, price: 100000, simTypes: [{ id: 's1', price: 90000 }, { id: 's2', price: 0 }] }],
  ['v0', { id: 'v0', productId: 7, price: 0, simTypes: [{ id: 's0', price: 0 }] }],
]);
const statics = new Map<string, number>([['acc-glass-iphone-17-v', 990]]);
const line = (o: any) => ({ count: 1, product: { id: 7 }, selectedVariant: { id: 'v1' }, ...o });

describe('order-check', () => {
  it('markup matches the site: 10 000 ₽ -> QR 11 200, card 11 500', () => {
    expect(markupPrice(10000, 12)).toBe(11200);
    expect(markupPrice(10000, 15)).toBe(11500);
    expect(markupPrice(128590, 15)).toBe(147880);
    expect(markupPrice(0, 15)).toBe(0);
  });

  it('prices a line from the DB, not from the request', () => {
    expect(priceLine(line({ count: 2, selectedVariant: { id: 'v1', price: 1 }, selectedSimtype: { id: 's1', price: 1 } }), db)).toEqual({ price: 90000, count: 2 });
    // a SIM row without a price falls back to the variant price
    expect(priceLine(line({ selectedSimtype: { id: 's2' } }), db).price).toBe(100000);
  });

  it('prices static accessories from the server table, ignoring the claimed price', () => {
    expect(priceLine({ count: 1, product: { id: 'acc-glass-iphone-17' }, selectedVariant: { id: 'acc-glass-iphone-17-v', price: 1 } }, db, statics).price).toBe(990);
  });

  it('rejects what it cannot price: unknown id, zero price, other product, bad count', () => {
    expect(() => priceLine(line({ selectedVariant: { id: 'acc-fake-v', price: 1 } }), db, statics)).toThrow();
    expect(() => priceLine(line({ selectedVariant: { id: 'v0' } }), db)).toThrow(); // no price at all
    expect(() => priceLine(line({ selectedVariant: { id: 'v0' }, selectedSimtype: { id: 's0', price: 5 } }), db)).toThrow();
    expect(() => priceLine(line({ product: { id: 8 } }), db)).toThrow(); // variant belongs to product 7
    expect(() => priceLine(line({ count: 0 }), db)).toThrow();
    expect(() => priceLine(line({ count: 1000 }), db)).toThrow();
    expect(() => priceLine(line({ count: undefined }), db)).toThrow();
    expect(() => priceLine(line({ selectedVariant: { id: 'constructor' } }), db, statics)).toThrow(); // prototype keys are not static ids
  });

  it('unknown payment method falls back to cash', () => {
    expect(payKey({ payment: { method: 'bitcoin' } })).toBe('cash');
    expect(payKey({ payment: { method: 'card' } })).toBe('card');
    expect(payKey(undefined)).toBe('cash');
  });

  it('detects an underpaid order', () => {
    const goods = expectedGoods([priceLine(line({ selectedSimtype: { id: 's1' } }), db)], 'card'); // 90 000 -> 103 500
    expect(goods).toBe(103500);
    expect(coversGoods(103500, 0, goods)).toBe(true);
    expect(coversGoods(90000, 0, goods)).toBe(false);
    expect(coversGoods(100000, 3500, goods)).toBe(true);
    expect(coversGoods(1, 0, goods)).toBe(false);
    expect(coversGoods(110000, 0, goods)).toBe(true);
  });
});
