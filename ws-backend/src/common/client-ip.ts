// The address of the visitor, as the reverse proxy in front of the API saw it.
// X-Forwarded-For is a list: every proxy appends the address it received the request from, and everything to the left of the
// proxies' own entries is whatever the client chose to send. So with N trusted proxies (TRUST_PROXY_HOPS, default 1 = nginx)
// the visitor is the N-th entry from the RIGHT; taking the first one (as before) let anybody pick their own "address".
// Without the header (direct connection) the socket address is used.
import { Logger } from '@nestjs/common';

export const trustedProxyHops = (env: NodeJS.ProcessEnv = process.env) => {
  const n = Number(env.TRUST_PROXY_HOPS ?? 1);
  return Number.isInteger(n) && n >= 0 ? n : 1;
};

// a proxy on this machine / network is expected (hops > 0) but the request came from a local address without X-Forwarded-For:
// every visitor would share one address and one rate-limit counter — say so once in the log instead of failing silently
let warned = false;
const isLocal = (a: string) => /^(::1|127\.|::ffff:127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|fc|fd)/i.test(a);
export const resetClientIpWarning = () => { warned = false; };

export const clientIp = (req: any, hops = trustedProxyHops()): string => {
  const xff = String(req?.headers?.['x-forwarded-for'] || '').split(',').map((s) => s.trim()).filter(Boolean);
  if (hops > 0 && xff.length >= hops) return xff[xff.length - hops];
  const socket = String(req?.socket?.remoteAddress || req?.ip || 'unknown');
  if (hops > 0 && !warned && isLocal(socket)) {
    warned = true;
    new Logger('ClientIp').warn(`No X-Forwarded-For on a request from ${socket}: check "proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;" in nginx, or set TRUST_PROXY_HOPS=0 if nothing is in front of the API. Until then all visitors share one rate-limit counter.`);
  }
  return socket;
};
