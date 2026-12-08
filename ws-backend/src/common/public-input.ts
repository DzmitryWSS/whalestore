import { BadRequestException, CanActivate, ExecutionContext, Injectable } from '@nestjs/common';

// Every form a visitor can send without logging in (orders, requests, questions, reviews, chat …) goes through this guard.
// Nothing a visitor types is ever rendered as HTML or put into SQL (React escapes, Telegram text is escaped, Prisma binds
// parameters), so these payloads are harmless — but they still reached the database and the managers' Telegram group.
//  1) obvious probes (XSS / SQL injection / template injection) are refused with 400: not saved, not posted to Telegram;
//  2) every other string is cleaned: HTML tags and control characters removed, so the managers see plain text.

const PROBES: RegExp[] = [
  /<\s*\/?\s*(script|svg|img|iframe|object|embed|style|link|meta|body|html|form|input|video|audio|math|base)\b/i,
  /\bon[a-z]{3,20}\s*=/i, // onerror= onload= onclick= …
  /(javascript|vbscript|data\s*:\s*text\/html)\s*:/i,
  /\b(pg_sleep|sleep|benchmark)\s*\(\s*\d|\bwaitfor\s+delay\b|\b(load_file|extractvalue|updatexml)\s*\(/i,
  /\bunion(\s+all)?\s+select\b/i,
  /;\s*(select\s+[\w*,\s]+\s+from|drop\s+(table|database)|insert\s+into|delete\s+from|update\s+\w+\s+set|truncate\s+table|exec\s*\()/i,
  /['"`]\s*(or|and)\s+['"`]?\w+['"`]?\s*=\s*['"`]?\w+/i, // ' OR '1'='1
  /['"`]\s*\)*\s*;\s*--|['"`]\s*--\s*$/, // ';--   ')--   '--
  /\{\{.*\}\}|\$\{.*\}|<%.*%>/s, // {{7*7}}  ${7*7}  <%= %>
];

export const isProbe = (s: string) => PROBES.some((re) => re.test(s));

// plain text: no tags, no stray angle brackets, no control characters (line breaks and tabs are kept)
export const cleanText = (s: string) =>
  s
    .replace(/<[^<>]*>/g, ' ')
    .replace(/[<>]/g, ' ')
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();

const MAX_DEPTH = 6;

// walks the body (strings, arrays, plain objects); returns the cleaned copy or throws on a probe
export const cleanBody = (v: unknown, depth = 0): unknown => {
  if (typeof v === 'string') {
    if (isProbe(v)) throw new BadRequestException('Недопустимые символы в сообщении');
    return cleanText(v);
  }
  if (depth >= MAX_DEPTH || v === null || typeof v !== 'object') return v;
  if (Array.isArray(v)) return v.map((x) => cleanBody(x, depth + 1));
  const out: Record<string, unknown> = {};
  for (const [k, x] of Object.entries(v)) {
    if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
    out[k] = cleanBody(x, depth + 1);
  }
  return out;
};

// Use it first: @UseGuards(PublicInputGuard, RateLimitGuard) — the limiter then counts by the cleaned phone / e-mail.
@Injectable()
export class PublicInputGuard implements CanActivate {
  canActivate(ctx: ExecutionContext) {
    const req = ctx.switchToHttp().getRequest();
    if (req.body && typeof req.body === 'object') req.body = cleanBody(req.body);
    return true;
  }
}
