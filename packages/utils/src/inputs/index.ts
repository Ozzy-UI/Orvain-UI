/**
 * Inputs page blocks (Multi-purpose, Search, Password, Phone number fields): the data and the
 * rules, framework-free. Components own the markup; nothing here draws.
 */

/* ── people, teams, roles ─────────────────────────────────── */

export type InpRoleId = 'admin' | 'editor' | 'viewer';
export interface InpRole {
  id: InpRoleId;
  name: string;
  /** Sentence for the footer: "They join as an editor." */
  article: string;
  note: string;
}
export const inpRoles: readonly InpRole[] = [
  { id: 'admin', name: 'Admin', article: 'an admin', note: 'Manages billing, members and settings' },
  { id: 'editor', name: 'Editor', article: 'an editor', note: 'Edits files and leaves comments' },
  { id: 'viewer', name: 'Viewer', article: 'a viewer', note: 'Views and comments, cannot edit' },
];
export const inpRole = (id: string): InpRole => inpRoles.find((r) => r.id === id) ?? inpRoles[1]!;

export interface InpPerson {
  name: string;
  email: string;
  team: string;
  status: 'Active' | 'Invited';
  /** A photo; without one the initial is drawn. */
  photo?: string | undefined;
}
export const inpPeople: readonly InpPerson[] = [
  { name: 'Priya Raman', email: 'priya@orvain.dev', team: 'Design', status: 'Active' },
  { name: 'Tom Okafor', email: 'tom@orvain.dev', team: 'Engineering', status: 'Active' },
  { name: 'Sofia Almeida', email: 'sofia@orvain.dev', team: 'Design', status: 'Invited' },
  { name: 'Daniel Weiss', email: 'daniel@orvain.dev', team: 'Engineering', status: 'Active' },
  { name: 'Mei Lin', email: 'mei@orvain.dev', team: 'Sales', status: 'Active' },
  { name: 'Jonas Berg', email: 'jonas@orvain.dev', team: 'Engineering', status: 'Invited' },
];
export const inpTeams = (people: readonly InpPerson[]): string[] => [...new Set(people.map((p) => p.team))];
export const inpStatuses = ['Active', 'Invited'] as const;

export const inpIsEmail = (s: string): boolean => /^[^\s@,;]+@[^\s@,;]+\.[a-z]{2,}$/i.test(s);
/** A tint 1 to 5 for an initial tile, stable for the same text. */
export const inpTint = (s: string): number => 1 + ([...s].reduce((a, c) => a + c.charCodeAt(0), 0) % 5);
/** Why an address cannot be invited, or an empty string. */
export function inpCheckAddress(value: string, members: readonly InpPerson[]): string {
  const a = value.trim();
  if (!inpIsEmail(a)) return a.includes('@') ? `Finish the address, like ${a.split('@')[0] || 'name'}@company.com.` : 'Enter a full email address, like name@company.com.';
  const m = members.find((p) => p.email === a.toLowerCase());
  return m ? `${m.name} is already in this workspace.` : '';
}
/** Splits pasted or typed text into addresses at commas, spaces and semicolons. */
export const inpSplitAddresses = (raw: string): string[] => raw.split(/[\s,;]+/).map((s) => s.trim()).filter(Boolean);

export function inpFilterPeople(people: readonly InpPerson[], q: string, teams: readonly string[] = [], statuses: readonly string[] = []): InpPerson[] {
  const term = q.trim().toLowerCase();
  return people.filter((p) => (!term || `${p.name} ${p.email}`.toLowerCase().includes(term)) && (!teams.length || teams.includes(p.team)) && (!statuses.length || statuses.includes(p.status)));
}
/** Text around the first occurrence of `q` (case-insensitive) as parts to draw, no markup. */
export function inpMarks(text: string, q: string): { text: string; hit: boolean }[] {
  const t = q.trim();
  const i = t ? text.toLowerCase().indexOf(t.toLowerCase()) : -1;
  if (i < 0) return [{ text, hit: false }];
  return [
    ...(i ? [{ text: text.slice(0, i), hit: false }] : []),
    { text: text.slice(i, i + t.length), hit: true },
    ...(i + t.length < text.length ? [{ text: text.slice(i + t.length), hit: false }] : []),
  ];
}
export const inpCountLine = (n: number, total: number): string => (n === total ? `${total} people` : `${n} of ${total} people`);

/* ── type-ahead for a select-only list ────────────────────── */

export function inpTypeAhead(buf: string, key: string, labels: readonly string[], from: number): { buf: string; at: number } {
  const next = buf + key.toLowerCase();
  const n = labels.length;
  for (let k = 1; k <= n; k++) {
    const j = (from + (next.length > 1 ? k - 1 : k)) % n;
    if (labels[j]!.toLowerCase().startsWith(next)) return { buf: next, at: j };
  }
  return { buf: next, at: -1 };
}

/* ── password ─────────────────────────────────────────────── */

export interface InpRule {
  id: 'len' | 'up' | 'num' | 'sym';
  name: string;
  short: string;
  missing: string;
  test: (v: string) => boolean;
}
export const inpRules: readonly InpRule[] = [
  { id: 'len', name: '8 characters or more', short: '8+ characters', missing: 'more characters', test: (v) => v.length >= 8 },
  { id: 'up', name: 'One uppercase letter', short: 'Uppercase', missing: 'an uppercase letter', test: (v) => /[A-Z]/.test(v) },
  { id: 'num', name: 'One number', short: 'Number', missing: 'a number', test: (v) => /\d/.test(v) },
  { id: 'sym', name: 'One symbol', short: 'Symbol', missing: 'a symbol', test: (v) => /[^A-Za-z0-9\s]/.test(v) },
];
export const inpVerdict = ['Not set', 'Weak', 'Fair', 'Almost', 'Strong'] as const;
export const inpMet = (v: string): number => inpRules.filter((r) => r.test(v)).length;
export const inpTier = (v: string): number => (v ? Math.max(1, inpMet(v)) : 0);
export const inpMissing = (v: string): string[] => inpRules.filter((r) => !r.test(v)).map((r) => r.missing);
export const inpListWords = (a: readonly string[]): string => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`);
const PW_CHARS = 'abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
/** A uniform random index below `n` from the platform's secure generator (rejection sampling, no modulo bias). */
export function inpSecureIndex(n: number): number {
  const c = globalThis.crypto;
  if (!c?.getRandomValues) throw new Error('A secure random source (crypto.getRandomValues) is required');
  const limit = Math.floor(0x100000000 / n) * n;
  const buf = new Uint32Array(1);
  do c.getRandomValues(buf);
  while (buf[0]! >= limit);
  return buf[0]! % n;
}
/** `n` characters of `chars`: secure by default; pass `rnd` (0..1) only for a seeded, repeatable run. */
const inpPick = (chars: string, n: number, rnd?: () => number): string =>
  Array.from({ length: n }, () => chars[rnd ? Math.floor(rnd() * chars.length) : inpSecureIndex(chars.length)]).join('');
const inpScramble = (n: number, rnd?: () => number): string => inpPick(PW_CHARS, n, rnd);
/** A strong, readable password: three groups of six. */
export function inpMakePassword(rnd?: () => number): string {
  let p = `${inpScramble(6, rnd)}-${inpScramble(6, rnd)}-${inpScramble(6, rnd)}`;
  if (!/\d/.test(p)) p = `${p.slice(0, 3)}7${p.slice(4)}`;
  if (!/[A-Z]/.test(p)) p = `K${p.slice(1)}`;
  if (!/[a-z]/.test(p)) p = `${p.slice(0, 1)}q${p.slice(2)}`;
  return p;
}
/** The text of the roll while a suggestion settles: settled characters, then random ones. */
export function inpSettle(target: string, k: number, rnd: () => number = Math.random): string {
  const settled = Math.floor(k * target.length);
  return target.slice(0, settled) + [...target.slice(settled)].map((c) => (c === '-' ? '-' : PW_CHARS[Math.floor(rnd() * PW_CHARS.length)])).join('');
}

/* ── phone ────────────────────────────────────────────────── */

export interface InpCountry {
  code: string;
  name: string;
  short?: string;
  /** The dialling code digits. */
  dial: string;
  /** How the code reads: "1 784". */
  dialLabel?: string;
  /** Digit groups of the national number. */
  groups: readonly number[];
  example: string;
  /** Shares a code with another country; never guessed from the code. */
  alt?: boolean;
}
export const inpCountries: readonly InpCountry[] = [
  { code: 'us', name: 'United States', dial: '1', groups: [3, 3, 4], example: '415 555 0134' },
  { code: 'gb', name: 'United Kingdom', short: 'UK', dial: '44', groups: [4, 6], example: '7400 123456' },
  { code: 'ca', name: 'Canada', dial: '1', groups: [3, 3, 4], example: '604 555 0198', alt: true },
  { code: 'fr', name: 'France', dial: '33', groups: [1, 2, 2, 2, 2], example: '6 12 34 56 78' },
  { code: 'de', name: 'Germany', dial: '49', groups: [4, 7], example: '1512 3456789' },
  { code: 'es', name: 'Spain', dial: '34', groups: [3, 3, 3], example: '612 345 678' },
  { code: 'it', name: 'Italy', dial: '39', groups: [3, 3, 4], example: '312 345 6789' },
  { code: 'nl', name: 'Netherlands', dial: '31', groups: [1, 8], example: '6 12345678' },
  { code: 'ie', name: 'Ireland', dial: '353', groups: [2, 3, 4], example: '85 123 4567' },
  { code: 'se', name: 'Sweden', dial: '46', groups: [2, 3, 2, 2], example: '70 123 45 67' },
  { code: 'jp', name: 'Japan', dial: '81', groups: [2, 4, 4], example: '90 1234 5678' },
  { code: 'in', name: 'India', dial: '91', groups: [5, 5], example: '98765 43210' },
  { code: 'br', name: 'Brazil', dial: '55', groups: [2, 5, 4], example: '11 91234 5678' },
  { code: 'mx', name: 'Mexico', dial: '52', groups: [2, 4, 4], example: '55 1234 5678' },
  { code: 'au', name: 'Australia', dial: '61', groups: [3, 3, 3], example: '412 345 678' },
  { code: 'sg', name: 'Singapore', dial: '65', groups: [4, 4], example: '8123 4567' },
  { code: 'za', name: 'South Africa', dial: '27', groups: [2, 3, 4], example: '71 123 4567' },
  { code: 'vc', name: 'Saint Vincent and the Grenadines', short: 'Saint Vincent', dial: '1784', dialLabel: '1 784', groups: [3, 4], example: '430 1234' },
];
export const inpCountry = (code: string): InpCountry => inpCountries.find((k) => k.code === code) ?? inpCountries[0]!;
export const inpDialOf = (k: InpCountry): string => `+${k.dialLabel ?? k.dial}`;
export const inpNeed = (k: InpCountry): number => k.groups.reduce((a, b) => a + b, 0);
export const inpShortName = (k: InpCountry): string => k.short ?? k.name;
export const inpInName = (k: InpCountry): string => (['us', 'gb', 'nl'].includes(k.code) ? 'the ' : '') + (k.code === 'gb' ? 'UK' : k.code === 'us' ? 'US' : k.name);
export function inpGroup(digits: string, groups: readonly number[]): string {
  const out: string[] = [];
  let i = 0;
  for (const n of groups) {
    if (i >= digits.length) break;
    out.push(digits.slice(i, i + n));
    i += n;
  }
  if (i < digits.length) out.push(digits.slice(i));
  return out.join(' ');
}
/** The country a run of digits starts with; the longest code wins (+1 784 is Saint Vincent, not the US). */
export function inpDetectDial(digits: string): InpCountry | null {
  const cs = inpCountries.filter((k) => !k.alt).sort((a, b) => b.dial.length - a.dial.length);
  return cs.find((k) => digits.startsWith(k.dial)) ?? null;
}
export const inpDigits = (s: string): string => s.replace(/\D/g, '');
export const inpClock = (s: number): string => `0:${String(s).padStart(2, '0')}`;
export const inpOtpLength = 6;

/* ── amounts and currencies ───────────────────────────────── */

export interface InpCurrency {
  code: string;
  name: string;
  symbol: string;
  /** Decimals: the yen has none. */
  digits: number;
  /** Units per US dollar: a demo table, not a feed. */
  rate: number;
  /** Circle flag code. */
  flag: string;
}
export const inpCurrencies: readonly InpCurrency[] = [
  { code: 'USD', name: 'US dollar', symbol: '$', digits: 2, rate: 1, flag: 'us' },
  { code: 'EUR', name: 'Euro', symbol: '€', digits: 2, rate: 0.9219, flag: 'eu' },
  { code: 'GBP', name: 'British pound', symbol: '£', digits: 2, rate: 0.7864, flag: 'gb' },
  { code: 'JPY', name: 'Japanese yen', symbol: '¥', digits: 0, rate: 151.37, flag: 'jp' },
  { code: 'CHF', name: 'Swiss franc', symbol: 'CHF', digits: 2, rate: 0.8812, flag: 'ch' },
  { code: 'SEK', name: 'Swedish krona', symbol: 'kr', digits: 2, rate: 10.62, flag: 'se' },
  { code: 'INR', name: 'Indian rupee', symbol: '₹', digits: 2, rate: 83.41, flag: 'in' },
];
const inpGrp = (i: string): string => i.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
export const inpFmtNum = (n: number, d: number): string =>
  n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
export const inpMoney = (n: number, cu: InpCurrency, digits = cu.digits): string =>
  `${cu.symbol}${cu.symbol.length > 1 ? ' ' : ''}${inpFmtNum(n, digits)}`;
/** Keeps digits and one decimal point, at most the currency's decimals; no leading zeros. */
export function inpAmtSanitize(v: string, d: number): string {
  let s = v.replace(/[^\d.]/g, '');
  if (d === 0) s = s.replace(/\./g, '');
  const k = s.indexOf('.');
  if (k >= 0)
    s =
      s.slice(0, k + 1) +
      s
        .slice(k + 1)
        .replace(/\./g, '')
        .slice(0, d);
  const [a = '', b] = s.split('.');
  const ip = a.replace(/^0+(?=\d)/, '').slice(0, 10);
  return b === undefined ? ip : `${ip || '0'}.${b}`;
}
/** The raw amount with thousands separators. */
export function inpAmtFormat(raw: string): string {
  if (!raw) return '';
  const [a = '', b] = raw.split('.');
  return b === undefined ? inpGrp(a) : `${inpGrp(a || '0')}.${b}`;
}
export const inpRawOf = (n: number, d: number): string => n.toFixed(d);
/** `n` of `from` in `to`, rounded to the target's decimals. */
export const inpConvert = (n: number, from: InpCurrency, to: InpCurrency): number =>
  Math.round((n / from.rate) * to.rate * 10 ** to.digits) / 10 ** to.digits;
/** The quick amounts of a limit: a tenth, a quarter, half and the whole cap, rounded to a tidy step. */
export function inpQuickAmounts(cap: number, digits: number): number[] {
  const step = digits ? 50 : 5000;
  return [0.1, 0.25, 0.5, 1].map((f) => Math.round((cap * f) / step) * step);
}
export type InpLimitTier = 'ok' | 'warn' | 'over';
export const inpLimitTier = (n: number, cap: number): InpLimitTier =>
  n > cap ? 'over' : n / cap >= 0.8 ? 'warn' : 'ok';

/* ── card ─────────────────────────────────────────────────── */

export type InpBrandId = 'visa' | 'mc' | 'amex';
export interface InpBrand {
  id: InpBrandId;
  name: string;
  len: number;
  cvc: number;
  groups: readonly number[];
}
export const inpBrands: Record<InpBrandId, InpBrand> = {
  visa: { id: 'visa', name: 'Visa', len: 16, cvc: 3, groups: [4, 4, 4, 4] },
  mc: { id: 'mc', name: 'Mastercard', len: 16, cvc: 3, groups: [4, 4, 4, 4] },
  amex: { id: 'amex', name: 'American Express', len: 15, cvc: 4, groups: [4, 6, 5] },
};
const inpBrandOf = (d: string): InpBrandId | null =>
  /^4/.test(d) ? 'visa' : /^(5[1-5]|2[2-7])/.test(d) ? 'mc' : /^3[47]/.test(d) ? 'amex' : null;
/** The Luhn check: true when the digits are a plausible card number. */
function inpLuhn(d: string): boolean {
  let s = 0;
  let alt = false;
  for (let i = d.length - 1; i >= 0; i--) {
    let n = Number(d[i]);
    if (alt) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    s += n;
    alt = !alt;
  }
  return s % 10 === 0;
}
const brandOr = (d: string): InpBrand => inpBrands[inpBrandOf(d) ?? 'visa'];
const inpCardLen = (d: string): number => brandOr(d).len;
export const inpCardSan = (v: string): string => {
  const d = v.replace(/\D/g, '');
  return d.slice(0, inpCardLen(d));
};
export const inpCardGroups = (d: string): readonly number[] => brandOr(d).groups;
export const inpCardFmt = (d: string): string => inpGroup(d, inpCardGroups(d));
export type InpCardErr = 'enter' | 'brand' | 'luhn' | 'incomplete';
export interface InpCardState {
  brand: InpBrandId | null;
  err?: InpCardErr;
  /** Complete and checks out. */
  ok?: boolean;
  len: number;
}
/** What a card number says about itself; "incomplete" and "enter" wait for `touched` (blur). */
export function inpCardState(d: string, touched: boolean): InpCardState {
  const brand = inpBrandOf(d);
  const len = inpCardLen(d);
  const done = d.length === len;
  if (!d) return { brand, len, ...(touched ? { err: 'enter' as const } : {}) };
  if (d.length >= 2 && !brand && (touched || d.length >= 4)) return { brand, len, err: 'brand' };
  if (done && !inpLuhn(d)) return { brand, len, err: 'luhn' };
  if (!done && touched) return { brand, len, err: 'incomplete' };
  return { brand, len, ok: done && !!brand };
}
export const inpCvcLength = (brand: InpBrandId | null): number =>
  brand ? inpBrands[brand].cvc : 3;
export const inpExpSan = (v: string): string => {
  let s = v.replace(/\D/g, '').slice(0, 4);
  if (s.length === 1 && Number(s) > 1) s = `0${s}`;
  return s;
};
export const inpExpFmt = (s: string): string =>
  s.length > 2 ? `${s.slice(0, 2)} / ${s.slice(2)}` : s.length === 2 ? `${s} / ` : s;
export type InpExpErr = 'add' | 'incomplete' | 'month' | 'expired';
/** The expiry's problem, or null; "add" and "incomplete" wait for `touched`. */
export function inpExpState(s: string, touched: boolean, now: Date = new Date()): InpExpErr | null {
  if (!s) return touched ? 'add' : null;
  if (s.length < 4) return touched ? 'incomplete' : null;
  const mm = Number(s.slice(0, 2));
  const yy = Number(s.slice(2));
  if (mm < 1 || mm > 12) return 'month';
  const y = now.getFullYear() % 100;
  if (yy < y || (yy === y && mm < now.getMonth() + 1)) return 'expired';
  return null;
}
/** Demo numbers that check out (and one that does not) for the "Try" row. */
export const inpTestCards: readonly { name: string; number: string }[] = [
  { name: 'Visa', number: '4242424242424242' },
  { name: 'Mastercard', number: '5555555555554444' },
  { name: 'Amex', number: '378282246310005' },
  { name: 'A mistyped digit', number: '4242424242424241' },
];

/* ── web addresses ────────────────────────────────────────── */

export const inpHostOf = (v: string): string =>
  v
    .replace(/^www\./i, '')
    .split(/[/?#]/)[0]!
    .toLowerCase();
export const inpValidUrl = (v: string): boolean =>
  /^[a-z0-9-]+(\.[a-z0-9-]+)+(:\d+)?([/?#].*)?$/i.test(v) && !/\s/.test(v);
/** The demo network: addresses ending .invalid, .test or .local, or with "down" in the host, do not answer. */
export const inpUnreachable = (v: string): boolean =>
  /\.(invalid|test|local)$/.test(inpHostOf(v)) || /down/.test(inpHostOf(v));
/** A pasted scheme taken out of an address: the rest, and whether it was http. Null when there is none. */
export function inpStripScheme(value: string): { value: string; http: boolean } | null {
  const m = value.match(/^\s*(https?):\/\//i);
  return m
    ? { value: value.slice(m[0].length).trim(), http: m[1]!.toLowerCase() === 'http' }
    : null;
}
export interface InpParam {
  k: string;
  v: string;
  tracking: boolean;
}
const TRACK = /^(utm_[a-z]+|fbclid|gclid|mc_cid|mc_eid|ref|igshid|_hsenc|_hsmi)$/i;
const inpIsTracking = (k: string): boolean => TRACK.test(k);
export function inpParseParams(v: string): InpParam[] {
  try {
    return [...new URL(`https://${v}`).searchParams.entries()].map(([k, val]) => ({
      k,
      v: val,
      tracking: inpIsTracking(k),
    }));
  } catch {
    return [];
  }
}
/** The address with only `keep` left in its query string. */
export function inpBuildUrl(v: string, keep: readonly InpParam[]): string {
  try {
    const u = new URL(`https://${v}`);
    const q = new URLSearchParams();
    keep.forEach((p) => q.append(p.k, p.v));
    const s = q.toString();
    return `${u.host}${u.pathname === '/' && !s ? '' : u.pathname}${s ? `?${s}` : ''}${u.hash}`;
  } catch {
    return v;
  }
}
export type InpSiteKey = 'figma' | 'github' | 'notion' | 'linear' | 'vercel' | 'stripe';
export interface InpSite {
  key: InpSiteKey;
  title: string;
  description: string;
  /** Where the address redirects to. */
  redirect: string | null;
}
const inpSites: Record<string, InpSite> = {
  'figma.com': {
    key: 'figma',
    title: 'Figma: the collaborative interface design tool',
    description:
      'Design, prototype and gather feedback in one place, with your whole team in the file.',
    redirect: 'www.figma.com',
  },
  'github.com': {
    key: 'github',
    title: 'GitHub · Build and ship software on one collaborative platform',
    description: 'Where developers host code, review pull requests and run their builds.',
    redirect: null,
  },
  'notion.so': {
    key: 'notion',
    title: 'Notion: the connected workspace for docs, wikis and projects',
    description: 'Write, plan and organise with your team in one tool.',
    redirect: 'www.notion.com',
  },
  'linear.app': {
    key: 'linear',
    title: 'Linear: plan and build products',
    description: 'The issue tracker built for speed, with cycles, projects and roadmaps.',
    redirect: null,
  },
  'vercel.com': {
    key: 'vercel',
    title: 'Vercel: build and deploy the best web experiences',
    description: 'Frameworks, workflows and infrastructure to ship faster.',
    redirect: null,
  },
  'stripe.com': {
    key: 'stripe',
    title: 'Stripe | Financial infrastructure to grow your revenue',
    description: 'Payments, billing and more for businesses of every size.',
    redirect: null,
  },
};
export const inpSite = (host: string): InpSite | undefined => inpSites[host];
/** The name before the first colon, bar or dot of a page title. */
export const inpSiteName = (s: InpSite): string => s.title.split(/[:·|]/)[0]!.trim();

/* ── share links ──────────────────────────────────────────── */

export type InpAccessId = 'any' | 'org' | 'inv';
export interface InpAccess {
  id: InpAccessId;
  title: string;
  note: string;
  /** The hint under the label while this is chosen. */
  hint: string;
}
export const inpAccessLevels: readonly InpAccess[] = [
  {
    id: 'any',
    title: 'Anyone with the link',
    note: 'No sign-in needed',
    hint: 'Anyone with this link can view the board.',
  },
  {
    id: 'org',
    title: 'Anyone at Orvain',
    note: 'Signed in with an orvain.dev account',
    hint: 'Only people signed in at Orvain can open it.',
  },
  {
    id: 'inv',
    title: 'Only people invited',
    note: '3 people have access',
    hint: 'Only the 3 people you invited can open it.',
  },
];
export interface InpExpiry {
  /** Days; 0 never expires. */
  days: number;
  title: string;
}
export const inpExpiries: readonly InpExpiry[] = [
  { days: 1, title: '1 day' },
  { days: 7, title: '7 days' },
  { days: 30, title: '30 days' },
  { days: 0, title: 'Never' },
];
/** "14 Nov": the day `days` from `now`. */
export const inpDayLabel = (now: Date, days: number): string =>
  new Date(now.getTime() + days * 86400000).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
  });
const SLUG = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
/** The link with a new random tail of `tail` characters. */
export function inpNewSlug(old: string, tail = 6, rnd?: () => number): string {
  const base = old.slice(0, old.lastIndexOf('/') + 1);
  return base + inpPick(SLUG, tail, rnd);
}
export const inpShareSlug = 'orvain.dev/s/9fQ2xL';

export * from './format';
