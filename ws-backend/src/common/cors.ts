// Browser origins that may call the API with credentials. Requests without an Origin header (server-side rendering, Telegram,
// curl, the shop's own backend jobs) are not subject to CORS and stay allowed; an unlisted origin simply gets no CORS headers.
const DEFAULTS = ['https://whalestore.ru', 'https://www.whalestore.ru', 'https://v2.whalestore.ru'];
const DEV = ['http://localhost:3000', 'http://127.0.0.1:3000', 'http://localhost:3001', 'http://127.0.0.1:3001'];

const norm = (o: string) => o.trim().replace(/\/+$/, '').toLowerCase();

/** CORS_ORIGINS="https://a.example,https://b.example" adds to the defaults (staging, a new domain …) */
export const allowedOrigins = (env: NodeJS.ProcessEnv = process.env): Set<string> => {
  const list = [...DEFAULTS, ...String(env.CORS_ORIGINS || '').split(',')];
  if (env.NODE_ENV !== 'production') list.push(...DEV);
  return new Set(list.map(norm).filter(Boolean));
};

export const corsOrigin = (allowed: Set<string> = allowedOrigins()) =>
  (origin: string | undefined, cb: (err: Error | null, ok?: boolean) => void) => cb(null, !origin || allowed.has(norm(origin)));
