import { parseSources } from './pricelist.parser';
import { DEFAULT_RULES } from './pricelist.rules';

const v = (id: string, mem: string, ram: string, color: string) => ({ id, mem, ram, color, price: 10000, available: true, sims: [] });
const rules: any[] = DEFAULT_RULES.map(r => ({ ...r }));
const run = (title: string, line: string) =>
  parseSources([{ name: 'a', text: line }], [{ id: 1, title, variants: [v('a', '128', '6', 'Silver')] }] as any, { rules, markup: 0 } as any).rows[0];

describe('pricelist parser: model names containing "M<digit>"', () => {
  it.each([
    ['POCO M8 5G', 'POCO M8 5G 6/128 Silver 13900'],
    ['POCO M7 5G', 'POCO M7 5G 6/128 Silver 13900'],
    ['POCO M8', 'POCO M8 6/128 Silver 13900'],
  ])('%s is not mistaken for an Apple M-chip', (title, line) => {
    const r = run(title, line);
    expect(r.status).not.toBe('unk');
    expect(r.productTitle).toBe(title);
  });

  it('still finds nothing for an unknown model', () => {
    expect(run('POCO X8', 'POCO M8 5G 6/128 Silver 13900').status).toBe('unk');
  });
});
