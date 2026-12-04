/**
 * Money, fields and billing maths shared by the Field group and Billing panel blocks:
 * the amount while it is typed, the currency and period lists, the domain and renewal
 * checks, the plan prices and the next invoice. No markup; the React and Vue views draw it.
 */

/** Splits a text on its en dashes so a view can draw each with the narrow-dash span. */
export const bgDashParts = (text: string): string[] => text.split('–');

export const bgFormatNumber = (n: number, decimals = 2): string =>
  n.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

export const bgMoney = (n: number, decimals = 0, symbol = '$'): string =>
  `${symbol}${bgFormatNumber(n, decimals)}`;

export function bgParseAmount(value: string): number {
  const n = Number.parseFloat(String(value).replace(/[^\d.]/g, ''));
  return Number.isFinite(n) ? n : 0;
}

/**
 * The amount while typing: digits and one dot only, thousands grouped, the decimals cut
 * to the currency's. Returns the text and how many characters from the end the caret keeps.
 */
export function bgGroupAmount(raw: string, decimals: number): string {
  const v = raw.replace(/[^\d.,]/g, '');
  const parts = v.replace(/,/g, '').split('.');
  let s = parts[0] ?? '';
  if (parts.length > 1 && decimals) s += `.${parts.slice(1).join('').slice(0, decimals)}`;
  return s.replace(/^(\d+)/, (m) => m.replace(/\B(?=(\d{3})+(?!\d))/g, ','));
}

export interface BgCurrency {
  code: string;
  /** ISO 3166 country code of the flag. */
  flag: string;
  name: string;
  symbol: string;
  decimals: number;
}
export const BG_CURRENCIES: readonly BgCurrency[] = [
  { code: 'USD', flag: 'us', name: 'US dollar', symbol: '$', decimals: 2 },
  { code: 'EUR', flag: 'eu', name: 'Euro', symbol: '€', decimals: 2 },
  { code: 'GBP', flag: 'gb', name: 'British pound', symbol: '£', decimals: 2 },
  { code: 'JPY', flag: 'jp', name: 'Japanese yen', symbol: '¥', decimals: 0 },
  { code: 'CHF', flag: 'ch', name: 'Swiss franc', symbol: 'CHF', decimals: 2 },
  { code: 'SEK', flag: 'se', name: 'Swedish krona', symbol: 'kr', decimals: 2 },
];

export type BgPeriodKey = 'mo' | 'qt' | 'yr';
export interface BgPeriod {
  key: BgPeriodKey;
  text: string;
  short: string;
  description: string;
  /** The adverb the invoice names it by. */
  adverb: string;
}
export const BG_PERIODS: readonly BgPeriod[] = [
  {
    key: 'mo',
    text: 'per month',
    short: '/mo',
    description: 'Renews on the 1st of every month',
    adverb: 'monthly',
  },
  {
    key: 'qt',
    text: 'per quarter',
    short: '/qtr',
    description: 'Renews every three months',
    adverb: 'quarterly',
  },
  {
    key: 'yr',
    text: 'per year',
    short: '/yr',
    description: 'Renews once a year',
    adverb: 'yearly',
  },
];

/** The domain field: lowercase letters, digits, dots and hyphens only. */
export const bgCleanDomain = (value: string): string =>
  value.toLowerCase().replace(/[^a-z0-9.-]/g, '');

export type BgDomainState = 'ok' | 'taken' | 'invalid';
export function bgCheckDomain(value: string): BgDomainState {
  if (/taken/.test(value)) return 'taken';
  return /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(value) ? 'ok' : 'invalid';
}

export const bgDomainDemo = (long = false): string =>
  long ? 'orvain-design-system-documentation.app' : 'orvain-ui.app';

const MONTH_NAMES = [
  'january',
  'february',
  'march',
  'april',
  'may',
  'june',
  'july',
  'august',
  'september',
  'october',
  'november',
  'december',
];

/** "1 October 2026" (any month prefix of three letters) as a date, or null. */
function bgParseDate(value: string): Date | null {
  const m = value
    .trim()
    .toLowerCase()
    .match(/^(\d{1,2})\s+([a-z]+)\s+(\d{4})$/);
  if (!m) return null;
  const mi = MONTH_NAMES.findIndex((x) => x.startsWith(m[2]!.slice(0, 3)));
  return mi < 0 ? null : new Date(Number(m[3]), mi, Number(m[1]));
}

const RENEWAL_FLOOR = new Date(2026, 8, 30);
export type BgRenewalState = 'ok' | 'format' | 'early';
export function bgCheckRenewal(value: string): BgRenewalState {
  const d = bgParseDate(value);
  if (!d) return 'format';
  return d < RENEWAL_FLOOR ? 'early' : 'ok';
}

export const BG_RENEWAL_PICKS = [
  { text: '30 September 2026', description: 'When the current period ends' },
  { text: '1 October 2026', description: 'First of next month' },
  { text: '1 January 2027', description: 'In three months' },
] as const;

/* ── the billing panel ── */

export interface BgBiller {
  key: string;
  name: string;
  email: string;
  /** A persona of the core Avatar. */
  persona: 'khadijaAlaa' | 'noahReed' | 'caraBrook' | 'theoWright';
}
export const bgBillers = (long = false): BgBiller[] => [
  {
    key: 'amelia',
    name: long ? 'Amelia Lawson-Whitmore' : 'Amelia Lawson',
    email: 'amelia@acme.co',
    persona: 'khadijaAlaa',
  },
  { key: 'noah', name: 'Noah Raed', email: 'noah@acme.co', persona: 'noahReed' },
  { key: 'mia', name: 'Mia Chen', email: 'mia@acme.co', persona: 'caraBrook' },
];

export interface BgBillingValue {
  amount: number;
  currency: string;
  period: BgPeriodKey;
  auto: boolean;
  who: number;
}

export interface BgChange {
  key: 'amount' | 'auto' | 'who';
  text: string;
}

/** What a save will change, as short phrases ("$1,480.00 per month", "invoiced by email"). */
export function bgBillingChanges(
  base: BgBillingValue,
  now: BgBillingValue,
  billers: readonly BgBiller[],
): BgChange[] {
  const out: BgChange[] = [];
  const cur = BG_CURRENCIES.find((c) => c.code === now.currency) ?? BG_CURRENCIES[0]!;
  const per = BG_PERIODS.find((p) => p.key === now.period) ?? BG_PERIODS[0]!;
  if (now.amount !== base.amount || now.currency !== base.currency || now.period !== base.period) {
    out.push({
      key: 'amount',
      text: `${bgMoney(now.amount, cur.decimals, cur.symbol)} ${per.text}`,
    });
  }
  if (now.auto !== base.auto)
    out.push({ key: 'auto', text: now.auto ? 'charged automatically' : 'invoiced by email' });
  if (now.who !== base.who)
    out.push({ key: 'who', text: `billed to ${billers[now.who]?.name.split(' ')[0] ?? ''}` });
  return out;
}

export interface BgPlan {
  key: 'starter' | 'pro' | 'business';
  name: string;
  description: string;
  monthly: number;
  yearly: number;
  tag?: string;
}
export const bgPlans = (long = false): BgPlan[] => [
  {
    key: 'starter',
    name: 'Starter',
    description: long
      ? 'For individuals and side projects getting started'
      : 'For individuals getting started',
    monthly: 8,
    yearly: 6,
  },
  {
    key: 'pro',
    name: 'Pro',
    description: long
      ? 'For growing teams that ship every week and need answers fast'
      : 'For growing teams that ship fast',
    monthly: 24,
    yearly: 19,
    tag: 'Popular',
  },
  {
    key: 'business',
    name: 'Business',
    description: long
      ? 'Security, compliance and admin controls for organisations at scale'
      : 'Security and controls for scale',
    monthly: 39,
    yearly: 31,
  },
];

export interface BgPlanValue {
  plan: BgPlan['key'];
  seats: number;
  yearly: boolean;
}

export const bgPlanPrice = (plan: BgPlan, yearly: boolean): number =>
  yearly ? plan.yearly : plan.monthly;

export function bgPlanTotal(plans: readonly BgPlan[], v: BgPlanValue): number {
  const p = plans.find((x) => x.key === v.plan) ?? plans[0]!;
  return bgPlanPrice(p, v.yearly) * v.seats;
}

/** The label of the primary: "Upgrade to Business", "Switch to Starter", "Update plan" or "Up to date". */
export function bgPlanAction(
  plans: readonly BgPlan[],
  base: BgPlanValue,
  now: BgPlanValue,
): string {
  if (base.plan === now.plan && base.seats === now.seats && base.yearly === now.yearly)
    return 'Up to date';
  if (now.plan === base.plan) return 'Update plan';
  const next = plans.find((x) => x.key === now.plan)!;
  const cur = plans.find((x) => x.key === base.plan)!;
  return bgPlanPrice(next, now.yearly) > cur.yearly
    ? `Upgrade to ${next.name}`
    : `Switch to ${next.name}`;
}

export interface BgInvoice {
  line: string;
  amount: number;
  tax: number;
  total: number;
  date: string;
  note: 'card' | 'email';
}
export function bgInvoice(
  amount: number,
  period: BgPeriodKey,
  auto: boolean,
  long = false,
): BgInvoice & { adverb: string } {
  const p = BG_PERIODS.find((x) => x.key === period) ?? BG_PERIODS[0]!;
  const tax = amount * 0.2;
  return {
    line: `${long ? 'Pro plan for Acme Corporation International' : 'Pro plan'} · ${p.adverb}`,
    amount,
    tax,
    total: amount + tax,
    date: '1 December 2026',
    note: auto ? 'card' : 'email',
    adverb: p.adverb,
  };
}
