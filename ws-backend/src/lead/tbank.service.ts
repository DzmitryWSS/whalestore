import { Injectable, Logger } from '@nestjs/common';
import { createHash } from 'crypto';
import * as https from 'https';
import { rootCertificates } from 'tls';
import { RUSSIAN_TRUSTED_ROOT_CA } from './russian-root-ca';
import { safeEqual } from 'src/common/safe-equal';

// T-Bank internet acquiring (API v2): https://www.tbank.ru/kassa/dev/payments/
// .env: TBANK_TERMINAL_KEY, TBANK_PASSWORD, TBANK_API_URL (default https://securepay.tinkoff.ru/v2),
//       TBANK_NOTIFY_URL — public address of POST /api/lead/tbank-notify (else the URL set in the T-Bank cabinet is used),
//       SITE_URL — the site, the buyer comes back to /thank-you after paying.

// Token: the root scalar parameters + Password, sorted by key, values joined, SHA-256 hex. Nested objects (DATA, Receipt) are not signed.
export const tbankToken = (params: Record<string, any>, password: string) => {
  const flat: Record<string, string> = { Password: password };
  for (const [k, v] of Object.entries(params)) {
    if (k === 'Token' || v === undefined || v === null || typeof v === 'object') continue;
    flat[k] = String(v);
  }
  const joined = Object.keys(flat).sort().map(k => flat[k]).join('');
  return createHash('sha256').update(joined).digest('hex');
};

// T-Bank's certificate chain ends in the Russian Trusted Root CA: trust it (in addition to the usual roots) for these calls only
const agent = new https.Agent({ ca: [...rootCertificates, RUSSIAN_TRUSTED_ROOT_CA], keepAlive: true });

export const postJson = (url: string, body: unknown, timeoutMs = 15_000) => new Promise<{ status: number; data: any }>((resolve, reject) => {
  const raw = JSON.stringify(body);
  const req = https.request(url, { method: 'POST', agent, headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(raw) }, timeout: timeoutMs }, res => {
    let text = '';
    res.setEncoding('utf8');
    res.on('data', c => (text += c));
    res.on('end', () => { let data: any = {}; try { data = JSON.parse(text); } catch { /* not JSON */ } resolve({ status: res.statusCode || 0, data }); });
  });
  req.on('timeout', () => req.destroy(new Error('timeout')));
  req.on('error', reject);
  req.end(raw);
});

export type TbankInit = { paymentId: string; url: string };

@Injectable()
export class TbankService {
  private readonly logger = new Logger(TbankService.name);
  post = postJson; // replaced in tests

  private get terminal() { return process.env.TBANK_TERMINAL_KEY || ''; }
  private get password() { return process.env.TBANK_PASSWORD || ''; }
  private get api() { return (process.env.TBANK_API_URL || 'https://securepay.tinkoff.ru/v2').replace(/\/+$/, ''); }

  get enabled() { return !!(this.terminal && this.password); }

  // creates a payment; the buyer pays on T-Bank's page (card, SBP, T-Pay, Долями — what is switched on for the terminal)
  async init(o: { orderId: string; amountRub: number; description: string; phone?: string | null; email?: string | null }): Promise<TbankInit> {
    const site = (process.env.SITE_URL || 'https://whalestore.ru').replace(/\/+$/, '');
    const back = (pay: string) => `${site}/thank-you?type=order&pay=${pay}&order=${encodeURIComponent(o.orderId)}`;
    const body: Record<string, any> = {
      TerminalKey: this.terminal,
      Amount: Math.round(o.amountRub * 100), // kopecks
      OrderId: o.orderId,
      Description: o.description.slice(0, 140),
      SuccessURL: back('success'),
      FailURL: back('fail'),
      ...(process.env.TBANK_NOTIFY_URL ? { NotificationURL: process.env.TBANK_NOTIFY_URL } : {}),
    };
    const data: Record<string, string> = {};
    if (o.phone) data.Phone = o.phone;
    if (o.email) data.Email = o.email;
    if (Object.keys(data).length) body.DATA = data;
    body.Token = tbankToken(body, this.password);

    const { status, data: r } = await this.post(`${this.api}/Init`, body);
    if (status !== 200 || !r?.Success || !r?.PaymentURL) {
      throw new Error(`T-Bank Init: ${r?.ErrorCode ?? status} ${r?.Message || ''} ${r?.Details || ''}`.trim());
    }
    return { paymentId: String(r.PaymentId), url: r.PaymentURL };
  }

  // a notification really comes from T-Bank: our terminal and a valid token
  verify(n: any) {
    if (!this.enabled || !n || typeof n !== 'object') return false;
    if (n.TerminalKey !== this.terminal) return false;
    return safeEqual(String(n.Token || ''), tbankToken(n, this.password));
  }
}
