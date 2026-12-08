import { BadRequestException } from '@nestjs/common';
import { cleanBody, cleanText, isProbe } from './public-input';

describe('public form input', () => {
  it('refuses the payloads seen on the live site and common probes', () => {
    for (const s of [
      '<img src=x onerror=alert(1)>MARK1894B',
      '<svg onload=alert(1)>',
      'MARK1894D <img src=x onerror=alert(1)> <svg onload=alert(1)>',
      "';SELECT pg_sleep(4)--",
      "1' OR '1'='1",
      "admin'--",
      '1 UNION SELECT password FROM users',
      'x"; DROP TABLE "Lead"; --',
      '<script>alert(1)</script>',
      'javascript:alert(1)',
      '{{7*7}}',
      '${7*7}',
      'sleep(5)',
    ]) expect(isProbe(s)).toBe(true);
  });

  it('lets ordinary messages through', () => {
    for (const s of [
      'Здравствуйте! Есть ли iPhone 17 Pro 256 ГБ в наличии?',
      'Цена < 100000? Хочу MacBook Pro 14" и 16"',
      'Hello; update me when it is in stock',
      'Звоните после 18:00 -- лучше в WhatsApp',
      'ivan_petrov@mail.ru',
      '+7 (999) 000-11-22',
      'Можно ли оплатить частями (Долями)?',
      'Модель "Air" — какая батарея?',
      'Перезвоните, пожалуйста: 8 999 000 11 22; спросить Олега',
    ]) expect(isProbe(s)).toBe(false);
  });

  it('cleans tags, stray brackets and control characters, keeps line breaks', () => {
    expect(cleanText('<b>Иван</b>')).toBe('Иван');
    expect(cleanText('от 3 <5 шт')).toBe('от 3 5 шт');
    expect(cleanText('строка 1\nстрока 2\u0007​')).toBe('строка 1\nстрока 2');
  });

  it('walks nested bodies, drops prototype keys, throws on a probe anywhere', () => {
    const out: any = cleanBody({ a: '<i>x</i>', n: 5, b: true, list: [{ v: '<u>y</u>' }], ['__proto__']: { polluted: 1 } });
    expect(out).toEqual({ a: 'x', n: 5, b: true, list: [{ v: 'y' }] });
    expect(({} as any).polluted).toBeUndefined();
    expect(() => cleanBody({ rows: [{ k: 'Комментарий', v: '<svg onload=alert(1)>' }] })).toThrow(BadRequestException);
  });
});
