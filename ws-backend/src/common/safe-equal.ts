import { createHash, timingSafeEqual } from 'crypto';

// constant-time comparison of two secrets of any length
export const safeEqual = (a: unknown, b: unknown) => {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  return timingSafeEqual(createHash('sha256').update(a).digest(), createHash('sha256').update(b).digest());
};
