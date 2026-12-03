import { timingSafeEqual } from 'crypto';

// Постоянный ключ для бота прайсов (заголовок X-Bot-Key). Работает только в разделе «tg» (см. StaffGuard).
export const BOT_SECTION = 'tg';
export const BOT_ADMIN = { id: 'bot', username: 'bot', name: 'Бот прайсов', role: 'BOT', active: true };
const MIN_LEN = 24;

// читается при вызове; не задан или короче MIN_LEN — ключ отключён (fail closed)
export const botKeyMatches = (given: unknown): boolean => {
  const key = process.env.BOT_API_KEY || '';
  if (key.length < MIN_LEN || typeof given !== 'string' || !given) return false;
  const a = Buffer.from(given), b = Buffer.from(key);
  return a.length === b.length && timingSafeEqual(a, b);
};
