/**
 * Billing blocks (PricingTable, PlanComparison, UpgradeCard, SubscriptionPanel,
 * UsageBilling, Invoices, Checkout) and the components they share (PriceTag,
 * LimitBar, QuantityStepper): the plan, period and money helpers, kept here so
 * React and Vue work the numbers out the same way.
 */

/** How a plan is paid for. */
export type BillingPeriod = 'monthly' | 'yearly';

/** A plan that is priced per editor. */
export interface BillingPlan {
  key: string;
  name: string;
  /** How many layers the tier mark fills (1 to 3). Default: its place in the list. */
  tier?: number;
  /** Price per editor a month, paid monthly. 0 is free. */
  monthly: number;
  /** Price per editor a month, paid yearly. Default: `monthly`. */
  yearly?: number;
  /** Most editors the plan takes. Leave it out for no limit. */
  maxSeats?: number;
  /** What the plan brings, one line each. */
  features?: string[];
  /** The button's words when the plan fits ("Start 14-day trial"). */
  cta?: string;
}

/** A face in a team: a photo, a built-in persona or initials. */
export interface BillingPerson {
  key: string;
  name: string;
  src?: string;
  /** A built-in Avatar persona (`shimaHayes`). */
  persona?: string;
  initials?: string;
}

/** The plan's price per editor a month for a period. */
export function planSeatPrice(plan: BillingPlan, period: BillingPeriod): number {
  return period === 'yearly' ? plan.yearly ?? plan.monthly : plan.monthly;
}

/** Whether a plan takes this many editors. */
export function planFits(plan: BillingPlan, seats: number): boolean {
  return plan.maxSeats == null || seats <= plan.maxSeats;
}

/** The first plan that takes the team (plans run cheapest first), or the last one. */
export function bestPlanIndex(plans: readonly BillingPlan[], seats: number): number {
  const i = plans.findIndex((p) => planFits(p, seats));
  return i === -1 ? plans.length - 1 : i;
}

/**
 * Money in a currency, with pence only when there are any (`£96`, `£10.40`).
 * `decimals` forces a number of places.
 */
export function formatBillingMoney(value: number, currency = 'GBP', locale = 'en-GB', decimals?: number): string {
  const whole = Math.abs(value - Math.round(value)) < 0.005;
  const dp = decimals ?? (whole ? 0 : 2);
  try {
    return new Intl.NumberFormat(locale, { style: 'currency', currency, minimumFractionDigits: dp, maximumFractionDigits: dp }).format(value);
  } catch {
    return `${currency} ${value.toFixed(dp)}`;
  }
}

/** The currency's sign on its own (`£`), for a PriceTag's raised symbol. */
export function currencySymbol(currency = 'GBP', locale = 'en-GB'): string {
  try {
    const part = new Intl.NumberFormat(locale, { style: 'currency', currency }).formatToParts(0).find((p) => p.type === 'currency');
    return part?.value ?? currency;
  } catch {
    return currency;
  }
}

/** A plain figure in the locale (`1,000`, `10.40`). */
export function formatBillingNumber(value: number, locale = 'en-GB', decimals?: number): string {
  const whole = Math.abs(value - Math.round(value)) < 0.005;
  const dp = decimals ?? (whole ? 0 : 2);
  return new Intl.NumberFormat(locale, { minimumFractionDigits: dp, maximumFractionDigits: dp }).format(value);
}

/** Where a value sits on a limit bar, 0 to 100. `log` keeps 3 and 20 apart on a 60 scale. */
export function limitBarPercent(value: number, max: number, scale: 'linear' | 'log' = 'linear'): number {
  if (!Number.isFinite(value) || max <= 0) return 100;
  if (value <= 0) return 0;
  const p = scale === 'log' ? (Math.log(Math.max(1, value)) / Math.log(Math.max(2, max))) * 100 : (value / max) * 100;
  return Math.max(scale === 'log' ? 4 : 0, Math.min(100, p));
}

/** What the rest of a period costs: `amount` a period, for `daysLeft` of `daysInPeriod`, to the penny. */
export function prorateAmount(amount: number, daysLeft: number, daysInPeriod: number): number {
  if (daysInPeriod <= 0) return 0;
  return Math.round((amount * daysLeft * 100) / daysInPeriod) / 100;
}

/** Groups a card number in fours (`4242 4242 42`). */
export function groupCardNumber(digits: string): string {
  return digits.replace(/\D/g, '').slice(0, 19).replace(/(.{4})(?=.)/g, '$1 ');
}

/** The brand a card number starts with, as soon as one digit tells. */
export function cardBrandOf(digits: string): 'visa' | 'mastercard' | 'amex' | undefined {
  const d = digits.replace(/\D/g, '');
  if (d.startsWith('4')) return 'visa';
  if (/^(5[1-5]|2[2-7])/.test(d) || d === '5' || d === '2') return 'mastercard';
  if (/^3[47]/.test(d) || d === '3') return 'amex';
  return undefined;
}

/** One plan's value on a limit row: the words and where the bar ends (`Infinity`: no limit). */
export interface BillingLimitValue {
  text: string;
  amount: number;
}

/** A limit compared across plans, drawn as LimitBars. */
export interface BillingLimitRow {
  key: string;
  label: string;
  /** A short explanation, shown as a tooltip on the label. */
  hint?: string;
  /** One per plan, in the plans' order. */
  values: readonly BillingLimitValue[];
  /** The end of the bars. Default 100. */
  max?: number;
  scale?: 'linear' | 'log';
  /** The row counts people: a plan below the team greys and says "you have N", and the team sits on the bar as a mark. */
  team?: boolean;
}

/** A feature compared across plans: `true` a check, `false` a dash, a string as it is. */
export interface BillingFeatureRow {
  key: string;
  label: string;
  hint?: string;
  values: readonly (boolean | string)[];
}

export interface BillingFeatureGroup {
  key: string;
  label: string;
  rows: readonly BillingFeatureRow[];
}

/** Every plan has the same value on this row. */
export function billingRowSame(values: readonly unknown[]): boolean {
  return values.every((v) => v === values[0]);
}

/** A limit before and after an upgrade: what you have in grey, the new limit growing out of it. */
export interface BillingLimitChange {
  key: string;
  label: string;
  from: BillingLimitValue;
  to: BillingLimitValue;
  /** The end of the bar. Default 100. */
  max?: number;
  scale?: 'linear' | 'log';
  /** Where your team sits on this bar (a warm mark). */
  mark?: number;
}

/** Something the plan counts this period: how much is used of how much. */
export interface BillingMeter {
  key: string;
  label: string;
  value: number;
  max: number;
  /** The used amount as words ("46 GB"). Default: the number. */
  text?: string;
  /** The limit as words ("100"). Default: the number. */
  maxText?: string;
}

/** A usage meter billed past an allowance, day by day. */
export interface BillingUsageMeter {
  key: string;
  label: string;
  /** What the plan includes this period. */
  included: number;
  /** One value per day of the period: what was used that day, or with `stock`, the level that day. Days after today are a projection. */
  daily: readonly number[];
  /** The meter is a level (storage), not a count that adds up. */
  stock?: boolean;
  /** After the number in words ("GB"); with a space. */
  suffix?: string;
  /** The word for one day's count in the readout ("calls", "runs"). */
  unit?: string;
  /** The price of each `per` units over the allowance (2 per 10,000). */
  price: number;
  per: number;
  /** How the price reads ("£2 per 10,000 over"). Default built from price and per. */
  rate?: string;
}

/** Running totals of a meter's days (a stock meter's levels stay as they are). */
export function usageRunning(m: BillingUsageMeter): number[] {
  if (m.stock) return m.daily.slice();
  let c = 0;
  return m.daily.map((v) => (c += v));
}

/** What `amount` units over the allowance cost on this meter. */
export function usageOverCost(m: BillingUsageMeter, amount: number): number {
  return (Math.max(0, amount - m.included) / m.per) * m.price;
}

export type BillingInvoiceStatus = 'paid' | 'failed' | 'upcoming';

/** One month's invoice: the bar in the list and the document beside it. */
export interface BillingInvoice {
  key: string;
  /** The month, short ("Oct"), and the year. */
  month: string;
  year: number;
  /** The invoice number; an upcoming invoice has none. */
  number?: string;
  /** The total, VAT included. */
  amount: number;
  status: BillingInvoiceStatus;
  /** When it was issued, or will be ("1 Nov"). */
  issued: string;
  /** What it covers ("1 to 31 Oct"). */
  period: string;
  /** When a paid invoice was paid. Default: the day it was issued. */
  paidOn?: string;
  /** The lines before VAT; the difference to `amount` is the VAT. */
  lines: readonly { label: string; amount: number }[];
  /** A failed payment: when the bank declined it, and when it is tried again. */
  declinedOn?: string;
  retryOn?: string;
}

/** A promo code the checkout accepts. */
export interface BillingPromo {
  code: string;
  /** Percent off. */
  percent: number;
  /** For how many months. */
  months: number;
  /** When the full price comes back ("February"). */
  until?: string;
}
