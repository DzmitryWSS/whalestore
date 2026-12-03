// Разбор прайса из Telegram — порт parseTG / parseAll из v2/adminv2.html:
// категории с правилами (iPhone, Samsung, iPad, Mac, Watch, AirPods, Ray-Ban…), страна по флагу, ЧЗ, дубли, несколько поставщиков.
import { PLRule } from './pricelist.rules';

export type PLVariant = { id: string; mem: string; ram: string; size?: string; diag?: string; color: string; price: number; available: boolean; sims: { id: string; name: string; price: number | null }[] };
export type PLProduct = { id: number; title: string; brand?: string; variants: PLVariant[] };
export type PLStatus = 'chg' | 'new' | 'same' | 'unk' | 'dup' | 'conf' | 'chz' | 'higher';
export type PLRow = {
  line: string; price: number; raw?: number; opt?: number; mk?: number; rule?: string;
  productId: number | null; productTitle: string; mem: string; ram: string; code: string; color: string; sim: string; cc: string; esim: boolean;
  status: PLStatus; why?: string; variantId?: string; simId?: string; current?: number;
  src?: string; wins?: number; only?: boolean; best?: { src?: string; price: number; raw?: number; mk?: number };
  gk?: string; sk?: string; selected?: boolean; available?: boolean; crest?: string; wcase?: string;
};

const HG: Record<string, string> = { 'а': 'a', 'е': 'e', 'о': 'o', 'с': 'c', 'р': 'p', 'х': 'x', 'у': 'y', 'к': 'k', 'м': 'm', 'н': 'h', 'т': 't', 'в': 'b', 'і': 'i' };
export const norm = (s0: string) => {
  let s = String(s0).toLowerCase().replace(/ё/g, 'е');
  const src = s;
  // кириллическая «а» среди латиницы и цифр — опечатка поставщика
  s = src.replace(/[а-яі]/g, (ch, i) => {
    const p = src[i - 1] || '', n = src[i + 1] || '';
    return ((/[a-z0-9]/.test(p) || /[a-z0-9]/.test(n)) && HG[ch]) ? HG[ch] : ch;
  });
  return s.replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{2300}-\u{23FF}\u{2B00}-\u{2BFF}\u{2190}-\u{21FF}\u{FE0F}\u{200D}]/gu, ' ').replace(/([a-z0-9])\+(?=\s|$)/g, '$1 plus').replace(/[+`*_~"«»|]/g, ' ').replace(/\s+/g, ' ').trim();
};

// «слова через запятую = значение» построчно
const pairs = (text = '') => {
  const out: [string, string][] = [];
  String(text).split('\n').forEach(l => {
    const p = l.split('=');
    if (p.length < 2) return;
    const to = p[1].trim();
    p[0].split(',').forEach(a => { a = norm(a); if (a) out.push([a, to]); });
  });
  return out;
};
const aliasMap = (rule?: PLRule | null) => { const m: Record<string, string> = {}; pairs(rule?.aliases).forEach(([a, to]) => { m[a] = to; }); return m; };

const parsePrice = (t: string) => {
  const re = /(?<![a-zа-я0-9/])(\d{1,3}(?:[ . ]\d{3})+(?!\d)|\d{4,7})/g;
  let m: RegExpExecArray | null, last = 0;
  while ((m = re.exec(t))) last = +String(m[1]).replace(/[ . ]/g, '');
  return last;
};
const parseRam = (t: string) => {
  const m = /(?:^|\s)(\d{1,2})\s*\/\s*(\d{2,4}|[1-8]\s*(?:tb|тб))(?:\s*(?:gb|гб|ssd))?(?=\s|$)/i.exec(t);
  if (!m) return null;
  const rom = /tb|тб/i.test(m[2]) ? `${parseInt(m[2], 10)} ТБ` : (+m[2] >= 1000 ? `${(+m[2] / 1024 | 0) || 1} ТБ` : `${m[2]} ГБ`);
  return { ram: m[1], rom, raw: m[0] };
};
const parseCode = (t: string) => {
  const m = /(?:^|[^a-z0-9])(sm-?[a-z]\d{3,4}[a-z0-9]{0,8}(?:\/ds)?)(?=[^a-z0-9]|$)/i.exec(t);
  return m ? m[1].toUpperCase().replace(/^SM-?/, 'SM-') : '';
};
const parseArt = (t: string) => {
  const m = /(?:^|\s)(m[a-z0-9]{3}\d)(?:ll\/a|[a-z]{2}\/a)?(?=\s|$)/.exec(t);
  if (!m || !/[a-z]/.test(m[1].slice(1, 4)) || /^m\d{4}$/.test(m[1])) return '';
  return m[1].toUpperCase();
};
const parseMem = (t: string) => {
  const m = /(?:^|\s)(64|128|256|512)\s*(?:gb|гб)?(?=\s|$)|(?:^|\s)([12])\s*(?:tb|тб)(?=\s|$)/i.exec(t);
  if (!m) return '';
  return m[2] ? `${m[2]} ТБ` : `${m[1]} ГБ`;
};
const memNum = (s: string) => { const m = String(s).toLowerCase().match(/(\d+)\s*(тб|tb)?/); return m ? (m[2] ? +m[1] * 1024 : +m[1]) : 0; };

const macTok = (w0: string) => {
  const w = w0.replace(/[^a-z0-9а-я]/g, '');
  if (/^20[1-3]\d$/.test(w)) return 'y' + w;
  if (/^se\d$/.test(w)) return 'se';
  return ({ mba: 'air', mbp: 'pro' } as Record<string, string>)[w] || w;
};
const MDEF: Record<string, 1> = { air: 1, pro: 1, neo: 1, mini: 1, max: 1, ultra: 1, '13': 1, '14': 1, '15': 1, '16': 1, a18: 1, se: 1, anc: 1, wireless: 1, wayfarer: 1, headliner: 1, gen1: 1, gen2: 1, gen3: 1, combo: 1, creator: 1, vlog: 1, adventure: 1, standard: 1, essentials: 1, bundle: 1, accessory: 1, kit: 1, tracker: 1, cinema: 1, transmitter: 1, edition: 1, advancedtracking: 1, '1tx': 1, '2tx': 1, '1rx': 1, wide: 1, evo: 1 };
const isDef = (w: string) => !!MDEF[w] || /^m\d$/.test(w) || /^s\d{1,2}$/.test(w);

const parseBand = (t: string) => {
  let sz = '', r = ' ' + String(t).replace(/[-–—,;:]/g, ' ').replace(/(^|\s)м(?=\s|$)/g, '$1m').replace(/(^|\s)с(?=\s|$)/g, '$1s').replace(/(^|\s)л(?=\s|$)/g, '$1l').replace(/\s*\/\s*(m|l)(?=\s|$)/g, '/$1') + ' ';
  let m = /\s(?:solo\s+loop\s+)?size\s*(\d{1,2})\s/.exec(r);
  if (m) { sz = `Size ${m[1]}`; r = r.replace(/\ssize\s*\d{1,2}\s/, ' '); }
  else {
    m = /\s(s\/m|m\/l)\s/.exec(r);
    if (m) { sz = m[1].toUpperCase(); r = r.replace(m[0], ' '); }
    else { m = /\s(s|m|l)\s/.exec(r); if (m) { sz = m[1].toUpperCase(); r = r.replace(m[0], ' '); } }
  }
  return { size: sz, rest: r.replace(/\s+/g, ' ').trim() };
};
const watchNorm = (t: string) => {
  const r = ` ${t} `.replace(/\smilaness?\s/g, ' milanese ').replace(/\s(with anchor|translucent)(?=\s)/g, ' ').replace(/\salp\s+lp\s/g, ' alpine loop ').replace(/\sal\s+loop\s/g, ' alpine loop ').replace(/\ssb\s/g, ' sport band ').replace(/\stml\s/g, ' titanium milanese loop ').replace(/\s(al|ti|alu|aluminum|aluminium)(?=\s)/g, ' ');
  return r.replace(/\s+/g, ' ').trim();
};

const cwords = (x: string) => norm(x).split(' ').map(w => w.replace(/[^a-zа-я0-9]/g, '')).filter(Boolean);
const STOP: Record<string, 1> = { esim: 1, nano: 1, sim: 1, dual: 1, ds: 1, duos: 1, '5g': 1, '4g': 1, lte: 1, gb: 1, tb: 1, 'гб': 1, 'тб': 1, ram: 1, rom: 1, new: 1, 'новый': 1, global: 1, eu: 1, rus: 1, 'рст': 1, 'ростест': 1, 'штук': 1, 'шт': 1, ch: 1, wifi: 1, cellular: 1, inch: 1, 'дюймов': 1, us: 1, ssd: 1, cpu: 1, gpu: 1, core: 1, typec: 1, usbc: 1, usb: 1, type: 1, c: 1, lightning: 1, magsafe: 1, 'от': 1, 'за': 1, 'штуку': 1 };
// у псевдонима можно перечислить несколько названий через «|» — берётся первое, что есть у товара
const pickColor = (cs: string[], target: string) => { for (const t of String(target).split('|').map(x => norm(x.trim()))) { const f = cs.find(c => norm(c) === t); if (f) return f; } return ''; };
function matchColorStrict(cs: string[], rest: string, al: Record<string, string>) {
  const ws = cwords(rest).filter(w => !STOP[w] && !/^\d+(gb|tb|гб|тб)?$/.test(w) && !/^(m\d|a\d{2})$/.test(w) && !/^\d+(c|core|cpu|gpu)$/.test(w) && !/^y20\d\d$/.test(w));
  const fits = (name: string) => {
    const cw = cwords(name);
    if (!cw.length) return false;
    const left = ws.slice();
    for (const w of cw) { const j = left.indexOf(w); if (j < 0) return false; left.splice(j, 1); }
    return left.length === 0;
  };
  let found = '';
  Object.keys(al).sort((a, b) => b.length - a.length).some(a => {
    if (fits(a)) { found = pickColor(cs, al[a]); return true; }
    return false;
  });
  if (found) return found;
  cs.some(c => { if (fits(c)) { found = c; return true; } return false; });
  return found;
}
const SYN: Record<string, string> = { black: 'черный', white: 'белый', silver: 'серебристый серебро', blue: 'синий голубой ледяной', burg: 'бордовый', burgundy: 'бордовый', bordo: 'бордовый', orange: 'оранжевый', gold: 'золотой', pink: 'розовый', green: 'зеленый', purple: 'фиолетовый', lavender: 'лавандовый фиолетовый', red: 'красный', gray: 'серый', grey: 'серый', 'черный': 'black', 'белый': 'white', 'серебристый': 'silver', 'синий': 'blue', 'голубой': 'blue sky', 'бордовый': 'burgundy burg', 'оранжевый': 'orange', 'золотой': 'gold', 'розовый': 'pink' };
function matchColor(p: PLProduct, rest: string, al: Record<string, string>, strict?: boolean) {
  const cs: string[] = [];
  p.variants.forEach(v => { if (v.color && !cs.includes(v.color)) cs.push(v.color); });
  if (strict) return matchColorStrict(cs, rest, al);
  const stop: Record<string, 1> = { esim: 1, nano: 1, sim: 1, 'гб': 1, 'тб': 1, gb: 1, tb: 1, 'чз': 1, air: 1, pro: 1, max: 1, plus: 1 };
  for (const a in al) if (rest.includes(a)) { const c2 = pickColor(cs, al[a]); if (c2) return c2; }
  const words = rest.split(' ').map(w => w.replace(/[^a-zа-я0-9]/g, '')).filter(w => w.length >= 3 && !/^\d+$/.test(w) && !stop[w]);
  let best = '', bl = 0;
  cs.forEach(c => {
    const cn = norm(c), cw = cn.split(' ');
    let sc = 0;
    if (cn && rest.includes(cn)) sc = cn.length + 100;
    else words.forEach(w => cw.forEach(k => { if (k && (k === w || k.includes(w) || w.includes(k)) && w.length > sc) sc = w.length; }));
    if (sc > bl) { bl = sc; best = c; }
  });
  if (!best) {
    words.forEach(w => {
      if (best || !SYN[w]) return;
      const alt = SYN[w].split(' ');
      cs.forEach(c => { if (best) return; const cw = norm(c).split(' '); if (alt.some(a => cw.includes(a))) best = c; });
    });
  }
  return best;
}

const flagCC = (raw: string) => {
  const re = /[\u{1F1E6}-\u{1F1FF}]/gu; let m: RegExpExecArray | null; const cs: string[] = [];
  while ((m = re.exec(raw))) { cs.push(String.fromCharCode(65 + (m[0].codePointAt(0)! - 0x1F1E6))); if (cs.length >= 2) break; }
  return cs.join('');
};
const ccList = (str: string) => {
  const out: string[] = []; const re = /[\u{1F1E6}-\u{1F1FF}]/gu; let m: RegExpExecArray | null; let buf: string[] = [];
  while ((m = re.exec(str))) { buf.push(String.fromCharCode(65 + (m[0].codePointAt(0)! - 0x1F1E6))); if (buf.length === 2) { out.push(buf.join('')); buf = []; } }
  String(str).replace(/[\u{1F1E6}-\u{1F1FF}]/gu, ' ').split(/[^A-Za-z]+/).forEach(w => { if (/^[A-Za-z]{2}$/.test(w)) out.push(w.toUpperCase()); });
  return out;
};
const genOf = (p: PLProduct) => {
  if (/air/i.test(p.title)) return 17;
  if (/duo/i.test(p.title)) return 18;
  const m = /(?:iphone|айфон)\s*(\d{2})/i.exec(p.title);
  return m ? +m[1] : 0;
};
function simFor(raw: string, p: PLProduct, rule: PLRule | null, allSims: string[]) {
  const r = rule || ({} as PLRule);
  if (r.sim === 'none') return '';
  const low = String(raw).toLowerCase();
  if (r.sim === 'conn') {
    if (/lte|cellular|5g|4g|\bsim|сотов/.test(low)) return 'Wi-Fi + LTE';
    if (/wi-?\s?fi|вай/.test(low)) return 'Wi-Fi';
    return '';
  }
  if (/nano|sim\s*\+|\+\s*sim|dual|физич|две\s*sim|2\s*sim/.test(low)) return 'SIM + eSIM';
  if (r.sim === 'text') return /e[\s-]?sim/.test(low) ? 'eSIM' : '';
  const gen = genOf(p), es = ccList(gen >= 17 ? (r.esim17 || '') : (r.esim16 || ''));
  const cc = flagCC(raw);
  let sim = '';
  if (cc) sim = es.includes(cc) ? 'eSIM' : 'SIM + eSIM';
  else if (/e[\s-]?sim/.test(low)) sim = 'eSIM';
  // у товара один тип SIM — он и есть; названия, которых у товара нет, не подставляем
  if (allSims.length === 1) return allSims[0];
  return sim && allSims.length && !allSims.some(s => norm(s) === norm(sim)) ? '' : sim;
}

export type PLSource = { name: string; text: string };
export type PLOptions = { rules: PLRule[]; markup?: number };

export function parsePricelist(text: string, products: PLProduct[], opts: PLOptions): PLRow[] {
  const rules = opts.rules;
  const gMarkup = Number(opts.markup) || 0;
  const ruleKeys = (r: PLRule) => String(r.match || '').split(',').map(norm).filter(Boolean);
  const ruleFor = (p: PLProduct | null) => {
    if (!p) return null;
    const n = ' ' + norm(`${p.title} ${p.brand || ''}`);
    // «Apple iPhone 18 Pro» — ключ категории «iphone» должен находиться и без бренда впереди
    // в каталоге бывают названия с русским словом впереди: «Фотоаппарат Canon …», «Фен-стайлер Dyson …»
    const n2 = n.replace(/^ (apple|samsung)\s+/, ' ').replace(/^ (фотоаппарат|экшн-камера|фен-стайлер|фен|стайлер|выпрямитель|пылесос)\s+/, ' ');
    let fb: PLRule | null = null;
    for (const r of rules) {
      const ks = ruleKeys(r);
      if (!ks.length) { if (r.fallback && !fb) fb = r; continue; }
      if (ks.some(k => n.indexOf(' ' + k) === 0 || n2.indexOf(' ' + k) === 0)) return r;
    }
    return fb || rules[rules.length - 1] || null;
  };
  const mm: Record<string, string> = {};
  rules.forEach(r => pairs(r.models).forEach(([a, to]) => { mm[a] = norm(to); }));
  const prodKeys = (p: PLProduct) => {
    const n = norm(p.title), ks = [n];
    const nb = n.replace(/^(iphone|ipad|apple watch|samsung galaxy|galaxy|airpods|macbook|apple)\s+/, '');
    if (nb && nb !== n && /[a-z]/.test(nb)) ks.push(nb);
    const nb2 = n.replace(/^(samsung|apple)\s+/, '');
    if (nb2 !== n && !ks.includes(nb2)) ks.push(nb2);
    // «Apple iPhone 18 Pro»: убираем бренд, затем линейку — строка прайса «18 Pro 256 …» без слова iPhone
    const nb3 = nb2.replace(/^(iphone|ipad|galaxy|airpods|macbook)\s+/, '');
    if (nb3 !== nb2 && /[a-z]/.test(nb3) && !ks.includes(nb3)) ks.push(nb3);
    return ks;
  };
  const QF: Record<string, 1> = { max: 1, plus: 1, mini: 1, ultra: 1, pro: 1, air: 1, e: 1, duo: 1, fold: 1, flip: 1, fe: 1, se: 1 };
  const matchModel = (t: string) => {
    let best: PLProduct | null = null, bl = 0;
    const okNext = (k: string) => !QF[t.slice(k.length).trim().split(' ')[0]];
    for (const a in mm) {
      if (t === a || t.indexOf(a + ' ') === 0) {
        const mp = products.find(p => norm(p.title) === mm[a]);
        if (mp && a.length > bl) { best = mp; bl = a.length; }
      }
    }
    products.forEach(p => prodKeys(p).forEach(k => { if (k && (t === k || t.indexOf(k + ' ') === 0) && k.length > bl && okNext(k)) { best = p; bl = k.length; } }));
    return best;
  };
  const tokenMatch = (t: string) => {
    const raw = t.split(' ').filter(Boolean), L = raw.map(macTok);
    const trig = L.some((w, i) => /^m\d$/.test(w) || w === 'dyson' || /^(hs|hd|ht|ph)\d{2}$/.test(w) || /^v\d{1,2}s?$/.test(w) || ['gen5', 'pencilvac', 'gopro', 'insta360', 'canon', 'kodak', 'powershot', 'pixpro', 'dji', 'fujifilm', 'instax', 'osmo', 'airpods', 'rayban', 'wayfarer', 'headliner', 'se', 'ultra', 'watch', 'neo', 'macbook', 'mac', 'mba', 'mbp'].includes(w) || /^s1\d$/.test(w) || (w === 'a18' && L[i + 1] === 'pro'));
    if (!trig) return null;
    const GENERIC = ['фотоаппарат', 'экшн-камера', 'фен-стайлер', 'фен', 'стайлер', 'выпрямитель', 'пылесос'];
    const SKIP = ['macbook', 'mac', 'apple', 'watch', 'meta', 'rayban', 'dyson'];
    let best: { p: PLProduct; left: (string | null)[] } | null = null, bs = 0;
    products.forEach(p => {
      const r = ruleFor(p);
      if (!r || !r.tokens) return;
      const P = norm(p.title).replace(/(^|\s)mark\s+iii(?=\s|$)/g, '$1mark 3').replace(/(^|\s)mark\s+ii(?=\s|$)/g, '$1mark 2').split(' ').map(macTok).filter(w => w && !SKIP.includes(w) && !GENERIC.includes(w)).map(w => w === 'standart' ? 'standard' : w);
      const left: (string | null)[] = L.slice();
      const ok = P.every(w => { const j = left.indexOf(w); if (j < 0) return false; left[j] = null; return true; });
      if (ok && P.length > bs) { bs = P.length; best = { p, left }; }
    });
    if (!best) return null;
    const b = best as { p: PLProduct; left: (string | null)[] };
    const extra: string[] = [], rest: string[] = [];
    raw.forEach((w, i) => {
      const c = b.left[i];
      if (c == null) return;
      if (SKIP.includes(c) || GENERIC.includes(c)) return;
      if (isDef(c)) extra.push(w); else rest.push(w);
    });
    if (extra.length && !ruleFor(b.p)?.dy) return { p: b.p, why: `комплектация не совпадает: в строке есть «${extra.join(' ')}», такого товара на сайте нет`, rest: rest.join(' ') };
    return { p: b.p, rest: rest.join(' ') };
  };

  let ctx: PLProduct | null = null, chzCtx = false;
  const out: PLRow[] = [];
  const productSims = (p: PLProduct) => [...new Set(p.variants.flatMap(v => v.sims.map(s => s.name)).filter(Boolean))];

  // строка «Band / Loop …» без цены — продолжение предыдущей (цена стоит выше)
  const lines: string[] = [];
  String(text).split('\n').forEach(x => {
    if (lines.length && /^\s*(band|loop|sport\s+band)\b/i.test(x) && !/\d{4,}/.test(lines[lines.length - 1])) lines[lines.length - 1] = lines[lines.length - 1].replace(/\s+$/, '') + ' ' + x.trim();
    else lines.push(x);
  });

  lines.forEach(rawLine => {
    const line = rawLine.trim();
    if (!line) { chzCtx = false; return; }
    const n0 = norm(line), yr = (/(?:^|[\s(])(20[1-3]\d)(?=[\s):]|$)/.exec(n0) || [])[1];
    let t = n0.replace(/\b\d{1,2}[./]\d{1,2}[./]\d{2,4}\b/g, ' ').replace(/\(\s*20[1-3]\d\s*\)|(^|\s)20[1-3]\d(?=[\s:]|$)/g, ' ').replace(/\s+/g, ' ').trim();
    // опечатки и написания поставщиков (камеры, Dyson)
    t = t.replace(/(^|\s)insta\s*360(?=\s|$)/g, '$1insta360').replace(/(^|\s)standart(?=\s|$)/g, '$1standard').replace(/(^|\s)acepro(?=\s|$)/g, '$1ace pro').replace(/(^|[\s/(])cooper(?=[\s/)-]|$)/g, '$1copper').replace(/(^|[\s/(])nick(?=[\s/)]|$)/g, '$1nickel').replace(/(^|\s)sv\s+(\d{2})(?=\s|$)/g, '$1sv$2').replace(/(^|\s)ps(?=g\d)/g, '$1').replace(/(^|\s)g(\d)\s+x(?=\s|$)/g, '$1g$2x').replace(/(^|\s)mark\s+iii(?=\s|$)/g, '$1mark 3').replace(/(^|\s)mark\s+ii(?=\s|$)/g, '$1mark 2').replace(/smartphone\s+stabilizer|device\s+only|портативные\s+электростанции/g, ' ').replace(/\s+/g, ' ').trim();
    // повтор артикула в строке («HD16 … HD16») схлопываем
    { const seen: Record<string, 1> = {}; t = t.split(' ').filter(w => { if (/^(?=.*\d)(?=.*[a-z])[a-z0-9]{3,}$/.test(w) && !/^(\d+(gb|tb|mm))$/.test(w)) { if (seen[w]) return false; seen[w] = 1; } return true; }).join(' '); }
    let code = parseCode(t);
    if (!code) {
      code = parseArt(t);
      if (code) t = t.replace(new RegExp('(^|\\s)' + code.toLowerCase() + '(?:ll\\/a|[a-z]{2}\\/a)?(?=\\s|$)'), '$1 ').replace(/\s+/g, ' ').trim();
    }
    if (code) t = t.replace(/(^|[^a-z0-9])sm-?[a-z]\d{3,4}[a-z0-9]{0,8}(?:\/ds)?(?=[^a-z0-9]|$)/i, '$1 ').replace(/\s+/g, ' ').trim();
    let opt = 0;
    const mo = /(?:^|[\s(,;])(?:опт\s*)?от\s*3\s*(?:шт\.?|штук)?\s*[-—:=]?\s*(\d{1,3}(?:[ . ]\d{3})+(?!\d)|\d{4,7})/.exec(t);
    if (mo) {
      opt = +mo[1].replace(/\D/g, '');
      t = t.replace(mo[0], ' ').replace(/(^|\s)1\s*[-–]\s*2\s*(шт\.?|штук)?(?=\s|$)/, ' ').replace(/[()]/g, ' ').replace(/\s+/g, ' ').trim();
    }
    let price = parsePrice(t);
    if (yr) t = t + ' y' + yr;
    if (price < 1000) price = 0;
    // ЧЗ (честный знак): такие строки в прайс не попадают; пометка действует на весь блок до пустой строки
    let chz = /(^|[^а-яa-z])(чз|chz)([^а-яa-z]|$)/.test(t) || /честн\S*\s*знак/.test(t) || /\u{1F320}/u.test(rawLine);
    t = t.replace(/(^|[^а-яa-z])(чз|chz)(?=[^а-яa-z]|$)/g, '$1 ').replace(/честн\S*\s*знак\S*/g, ' ').replace(/\s+/g, ' ').trim();
    let p = matchModel(t), tm: ReturnType<typeof tokenMatch> = null, byCode = false;
    // Samsung по коду модели (SM-S948…): код важнее названия
    if (code) {
      const cl = code.toLowerCase();
      let bk = '';
      for (const k in mm) if (/^sm-/.test(k) && cl.indexOf(k) === 0 && k.length > bk.length) bk = k;
      if (bk) { const cp = products.find(q => norm(q.title) === mm[bk]); if (cp) { p = cp; byCode = true; } }
    }
    // «M8» в названии самого товара (POCO M8, Redmi…) — это не чип Apple M1–M9
    const ownM = !!p && ruleFor(p)?.id !== 'mac' && /(^|\s)m\d(\s|$)/.test(norm(p.title));
    const chip = !ownM && /(^|\s)m\d(\s|$)|(^|\s)a18 pro|macbook|(^|\s)(mba|mbp|neo)(\s|$)/.test(t) && !/(^|\s)ipad/.test(t);
    if (!byCode && (!p || ruleFor(p)?.tokens || chip)) {
      const x = tokenMatch(t);
      if (x) { tm = x; p = x.p; } else if (chip && p && !ruleFor(p)?.tokens) p = null;
    }
    if (!price) { if (p) ctx = p; chzCtx = chz; return; }
    if (chzCtx) chz = true;
    if (!p) p = ctx;
    const blank = { productId: null, productTitle: '', mem: '', ram: '', code: '', color: '', sim: '', cc: '', esim: false };
    if (!p) { out.push({ ...blank, line, price, status: 'unk' }); return; }

    let rest = tm ? tm.rest : t;
    if (!tm) {
      const pk = prodKeys(p), pn = norm(p.title);
      for (const a in mm) if (mm[a] === pn) pk.push(a);
      pk.sort((a, b) => b.length - a.length).forEach(k => { if (k && (rest === k || rest.indexOf(k + ' ') === 0)) rest = rest.slice(k.length).trim(); });
    }
    rest = rest.replace(/(?<![a-zа-я0-9/])(\d{1,3}(?:[ . ]\d{3})+(?!\d)|\d{4,7})/g, ' ').replace(/\s+/g, ' ').trim();
    const rule = ruleFor(p), al = aliasMap(rule), mk = gMarkup + (Number(rule?.markup) || 0);
    let wb: { size: string; rest: string } | null = null, wcase = '';
    if (rule?.watch) {
      // размер корпуса: 38…49 мм
      const cm = /(^|\s)(38|40|41|42|43|44|45|46|47|49)(?:\s*мм|\s*mm)?(?=\s|$)/.exec(rest);
      if (cm) { wcase = cm[2]; rest = rest.replace(cm[0], ' ').replace(/\s+/g, ' ').trim(); }
      // Galaxy Watch: модельные слова не цвет
      if (rule.gw) rest = rest.split(' ').filter(w => { const c = w.replace(/[^a-z0-9а-я]/g, ''); return c && !/^(galaxy|samsung|watch\d*|ultra\d*|classic|lte|bt|\d{1,3}|l\d{3}[a-z]*|sm)$/.test(c); }).join(' ');
      wb = rule.gw ? { size: '', rest } : parseBand(rest);
      rest = watchNorm(wb.rest);
      if (rule.gw) { /* цвет как есть */ }
      else if (/ultra/i.test(p.title)) rest = rest.replace(/^(black|natural|slate|silver)\s+titanium\b(?!\s+milanese)/, '$1');
      else {
        const sl = rest.indexOf('/');
        if (sl >= 0) rest = rest.slice(0, sl).trim();
        rest = (' ' + rest).replace(/\s(sport\s+band|sport\s+loop|band)(?=\s|$).*$/, '').trim();
      }
    } else if (rule?.fit) {
      let fr = ` ${rest} `, fz = '';
      const fm = /\s(m|l)\s/.exec(fr);
      if (fm) { fz = fm[1].toUpperCase(); fr = fr.replace(fm[0], ' '); }
      if (/\sf\s/.test(fr)) { if (!code) code = 'F'; fr = fr.replace(/\sf\s/, ' '); }
      wb = { size: fz, rest: fr.replace(/\s+/g, ' ').trim() };
      rest = wb.rest;
    }
    // Dyson: комплектация (Origin, Pro, Car Kit…) идёт в «память», остальное — цвет
    let dyTags = '';
    if (rule?.dy) {
      let r = ' ' + rest.replace(/[()+\-–—]/g, ' ').replace(/\//g, ' / ') + ' ';
      const tg: string[] = [];
      const TAGS: [RegExp, string][] = [[/\s(origin)\s/, 'Origin'], [/\s(submarine)\s/, 'Submarine'], [/\s(car)\s+(cit|kit)?\s*/, 'Car Kit'], [/\s(coanda)\s+2x\s/, 'Coanda 2x'], [/\s(multi)\s+styler\s/, 'Multi Styler'], [/\s(animal)\s/, 'Animal'], [/\s(slim)\s+(fluffy)\s/, 'Slim Fluffy'], [/\s(fluffycones)\s/, 'Fluffycones'], [/\s(cyclone)\s/, 'Cyclone'], [/\s(outsize)\s/, 'Outsize'], [/\s(pro)\s/, 'Pro'], [/\s(кейс\S*|case)\s/, 'кейс'], [/\s(диффузор\S*|diffuser)\s/, 'диффузор']];
      TAGS.forEach(T => { if (T[0].exec(r)) { tg.push(T[1]); r = r.replace(T[0], ' '); } });
      r = r.split(' ').filter(w => { const c = w.replace(/[^a-zа-я0-9]/g, ''); return c && !/^(airwrap|supersonic|airstrait|straightener|complete|long|detect|absolute|travel|sv\d+[a-z]?|ds\d+|piston|наша|нашa|вилка|насадки|насадок|\d+|plus|kit|tvhs|x|multi|styler|2026|2025)$/.test(c); }).join(' ');
      const ORD = ['Origin', 'Pro', 'Coanda 2x', 'Multi Styler', 'Submarine', 'Car Kit', 'Animal', 'Slim Fluffy', 'Fluffycones', 'Cyclone', 'Outsize', 'кейс', 'диффузор'];
      tg.sort((a, b) => ORD.indexOf(a) - ORD.indexOf(b));
      dyTags = tg.join(' + ');
      rest = r.replace(/\s*\/\s*/g, ' ').replace(/\s+/g, ' ').trim();
    }
    const rr = wb ? null : parseRam(rest);
    let ram = '';
    if (rr) { ram = rr.ram; rest = rest.replace(rr.raw, ' ' + rr.rom.replace(' ГБ', '').replace(' ТБ', 'tb') + ' ').replace(/\s+/g, ' ').trim(); }
    const mem = rule?.dy ? dyTags : (wb ? wb.size : (rr ? rr.rom : parseMem(rest)));
    const color = matchColor(p, rest, al, rule?.strict);
    const sim = simFor(rawLine, p, rule, productSims(p));
    const cc = flagCC(rawLine);
    const row: PLRow = {
      line, raw: price, price: price + mk, opt: opt ? opt + mk : 0, mk, rule: rule?.name || '',
      productId: p.id, productTitle: p.title, mem, ram, code, color, sim, cc, esim: /esim/i.test(sim), status: 'unk', crest: rest,
      sk: `${sim || ''}|${cc || ''}${ram ? '|r' + ram : ''}${code ? '|' + code : ''}`,
    };

    const ncol = [...new Set(p.variants.map(x => x.color).filter(Boolean))];
    // у часов с одним размером корпуса его можно не указывать в строке
    const diags: number[] = [];
    p.variants.forEach(x => { if (x.diag) { const dn = parseInt(x.diag, 10); if (!diags.includes(dn)) diags.push(dn); } });
    if (!wcase && diags.length === 1) wcase = String(diags[0]);
    row.wcase = wcase;
    const hasDiag = !!rule?.watch && diags.length > 0, hasBs = !!rule?.watch && p.variants.some(x => x.size);
    const exact = !!(rule && (rule.watch || rule.fit || rule.dy));
    const wantMem = exact ? (mem || '') : (mem || p.variants[0]?.mem || '');
    const sameMem = (x: PLVariant) => {
      if (hasBs) {
        if (!x.size) return !mem;
        return String(x.size).split(/\s*,\s*/).map(z => z.toUpperCase()).includes(String(mem || '').toUpperCase());
      }
      if (rule?.fit) return (x.size || x.mem || '') === wantMem;
      return exact ? (x.mem || '') === wantMem : memNum(x.mem) === memNum(wantMem);
    };
    const caseOk = (x: PLVariant) => !hasDiag || (!!wcase && parseInt(x.diag || '', 10) === +wcase);
    let v: PLVariant | undefined = (!color && ncol.length > 1) ? undefined : p.variants.find(x => sameMem(x) && caseOk(x) && (!color || x.color === color) && (!x.ram || !ram || String(x.ram) === String(ram)));
    if (!v && ram && p.variants.some(x => x.ram && sameMem(x) && x.color === color)) row.why = 'оперативная память не совпадает';
    const nm = [...new Set(p.variants.map(x => x.mem))];
    if (tm?.why) { v = undefined; row.why = tm.why; }
    else if (hasDiag && !wcase) { v = undefined; row.why = 'не указан размер корпуса — проверьте вручную'; }
    else if (rule?.watch && !mem && color && !p.variants.some(x => (hasBs ? !x.size : !x.mem) && x.color === color)) { v = undefined; row.why = 'не указан размер ремешка — проверьте вручную'; }
    else if (rule?.fit && !mem) { v = undefined; row.why = 'не указана посадка M или L — проверьте вручную'; }
    else if (rule?.strict && !rule.watch && !rule.fit && !rule.dy && !mem && nm.length > 1) { v = undefined; row.why = 'память не распознана — проверьте вручную'; }
    else if (rule?.sim === 'conn' && !sim && productSims(p).length > 1) { v = undefined; row.why = 'не указано Wi-Fi или Wi-Fi + LTE'; }
    else if (!color && ncol.length > 1) row.why = rule?.strict ? 'такого цвета нет у товара на сайте — проверьте вручную' : 'цвет не распознан';
    if (!v && p.variants.length === 1 && !mem && !color) v = p.variants[0];

    if (!v) {
      row.status = row.why && /Wi-Fi|комплектация|память|ремешка|посадка|корпуса/.test(row.why) ? 'unk' : ((mem && color) || (color && !mem) || (mem && ncol.length <= 1) ? 'new' : 'unk');
    } else {
      row.variantId = v.id; row.available = v.available;
      const s = sim ? v.sims.find(x => norm(x.name) === norm(sim) && x.price != null) : undefined;
      if (s) { row.simId = s.id; row.current = s.price!; } else row.current = v.price;
      row.status = row.current === row.price && v.available ? 'same' : 'chg';
      row.selected = row.status === 'chg';
    }
    if (chz) { row.status = 'chz'; row.selected = false; delete row.variantId; delete row.simId; delete row.current; }
    out.push(row);
  });

  // одна позиция в нескольких строках: одинаковая цена — дубль, разные — на выбор менеджера
  const byv: { vid: string; sk: string; rows: PLRow[] }[] = [];
  out.forEach(r => {
    if (!r.variantId) return;
    let g = byv.find(x => x.vid === r.variantId && x.sk === r.sk);
    if (!g) { g = { vid: r.variantId, sk: r.sk || '', rows: [] }; byv.push(g); }
    g.rows.push(r);
  });
  byv.forEach((g, gi) => {
    if (g.rows.length < 2) return;
    if (new Set(g.rows.map(r => r.price)).size === 1) g.rows.forEach((r, i) => { if (i > 0) { r.selected = false; r.status = 'dup'; } });
    else g.rows.forEach(r => { r.selected = false; r.status = 'conf'; r.gk = String(gi); });
  });
  return out;
}

// несколько поставщиков: по позиции берём самую низкую цену, остальные — «Дороже»
export function parseSources(sources: PLSource[], products: PLProduct[], opts: PLOptions) {
  const S = sources.filter(x => String(x.text || '').trim());
  let out: PLRow[] = [];
  S.forEach((x, si) => parsePricelist(x.text, products, opts).forEach(r => { r.src = x.name; if (r.gk != null) r.gk = `${si}:${r.gk}`; out.push(r); }));
  const multi = S.length > 1;
  if (!multi) return { rows: out, multi };

  const groups: Record<string, PLRow[]> = {};
  out.forEach(r => {
    let key: string;
    if (r.variantId && ['chg', 'same', 'conf', 'dup'].includes(r.status)) key = `${r.variantId}|${r.sk}`;
    else if (r.status === 'new' && r.productId) key = `n|${r.productId}|${r.mem}|${r.color}|${r.sk}`;
    else return;
    (groups[key] ||= []).push(r);
  });
  Object.values(groups).forEach(rows => {
    if (new Set(rows.map(r => r.src)).size < 2) { rows.forEach(r => { r.only = true; }); return; }
    const best = rows.slice().sort((a, b) => a.price - b.price)[0];
    rows.forEach(r => {
      if (r === best) {
        if (r.variantId) { r.status = r.current === r.price && r.available ? 'same' : 'chg'; r.selected = r.status === 'chg'; }
        else { r.status = 'new'; r.selected = false; }
        r.wins = rows.length - 1;
      } else {
        r.status = r.price === best.price && r.src === best.src ? 'dup' : 'higher';
        r.selected = false;
        r.best = { src: best.src, price: best.price, raw: best.raw, mk: best.mk };
      }
    });
  });
  const ord = (r: PLRow) => r.variantId ? 0 : (r.status === 'new' ? 1 : (r.productId ? 2 : 3));
  out = out.map((r, i) => [r, i] as const).sort(([a, ai], [b, bi]) => {
    if (ord(a) !== ord(b)) return ord(a) - ord(b);
    if ((a.variantId && b.variantId) || (a.status === 'new' && b.status === 'new' && a.productId && b.productId)) {
      const ka = `${a.productTitle}|${a.variantId || a.mem + a.color}|${a.sk}`, kb = `${b.productTitle}|${b.variantId || b.mem + b.color}|${b.sk}`;
      if (ka !== kb) return ka < kb ? -1 : 1;
      return a.price - b.price;
    }
    return ai - bi;
  }).map(x => x[0]);
  return { rows: out, multi };
}

// варианты в наличии у товаров из прайса, которых в прайсе нет — для режима «Пометить нет в наличии»
export function missingVariants(rows: PLRow[], products: PLProduct[]) {
  const inMsg = new Set(rows.filter(r => r.productId && r.status !== 'chz').map(r => r.productId));
  const res: string[] = [];
  products.forEach(p => {
    if (!inMsg.has(p.id)) return;
    p.variants.forEach(v => {
      if (!v.available) return;
      const covered = rows.some(r => r.variantId === v.id || (r.productId === p.id && r.status === 'new' && r.mem === v.mem && r.color === v.color));
      if (!covered) res.push(v.id);
    });
  });
  return res;
}
