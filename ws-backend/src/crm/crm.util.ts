export const digits = (p?: string | null) => {
  let d = String(p || '').replace(/\D/g, '');
  if (d.length === 11 && d[0] === '8') d = '7' + d.slice(1);
  if (d.length === 10) d = '7' + d;
  return d;
};

export const ORDER_STEPS = ['Новый', 'Подтверждён', 'Собран', 'В пути', 'Выдан'];
export const orderNo = (n: number) => `WS-${1000 + n}`;
export const leadNo = (n: number) => `L-${1000 + n}`;

// «Apple iPhone 17 (256 ГБ · Black) — 1 × 90 000 ₽ = 90 000 ₽» → строки заказа
export const parseLines = (rows: any[]) => {
  const raw = String((rows || []).find(r => r.k === 'Товары')?.v || '');
  return raw.split('\n').filter(Boolean).map(line => {
    const m = line.match(/^(.*?) — (\d+) × ([\d\s ]+) ₽/);
    if (!m) return { name: line, qty: 1, price: 0, imei: '' };
    return { name: m[1], qty: +m[2], price: +m[3].replace(/\D/g, ''), imei: '' };
  });
};

export const rowOf = (rows: any[], k: string) => String((rows || []).find(r => r.k === k)?.v || '');
