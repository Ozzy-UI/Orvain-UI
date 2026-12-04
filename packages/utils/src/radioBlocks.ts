/**
 * Model of the radio-group blocks (email frequency, plan pickers, workspace defaults, payment methods, radio
 * cards). Framework-free: keyboard stepping, weekly load, plan prices and diffs. No markup is built here.
 */

/** The next radio of an APG radio group for an arrow key: wraps, skips unavailable ones. Undefined for other keys. */
export function radioStep(values: readonly string[], current: string, key: string, skip: (value: string) => boolean = () => false): string | undefined {
  const dir = key === 'ArrowDown' || key === 'ArrowRight' ? 1 : key === 'ArrowUp' || key === 'ArrowLeft' ? -1 : 0;
  if (!dir) return undefined;
  const open = values.filter((v) => !skip(v));
  if (!open.length) return undefined;
  const at = Math.max(0, open.indexOf(current));
  return open[(at + dir + open.length) % open.length];
}

/** Which radio takes the tab stop: the checked one, else the first available. */
export const radioTabStop = (values: readonly string[], checked: string | undefined, skip: (value: string) => boolean = () => false): string | undefined =>
  checked !== undefined && values.includes(checked) && !skip(checked) ? checked : values.find((v) => !skip(v));

/* ── email frequency ──────────────────────────────────────────────────── */

/** Emails per weekday (Monday first), the time under each day, and whether one bar stands for a digest. */
export interface WeekPlan {
  counts: number[];
  times?: string[];
  big?: boolean;
}
export const weekTotal = (plan: WeekPlan): number => plan.counts.reduce((a, b) => a + b, 0);

/* ── plans ─────────────────────────────────────────────────────────────── */

export interface RadioPlanFeature {
  label: string;
  /** False: a limit rather than a gain, never listed as "adds" when moving to this plan. */
  gain?: boolean;
}
export interface RadioPlanOption {
  value: string;
  name: string;
  /** The line shown on the card; defaults to the name. */
  label?: string;
  description: string;
  badge?: string;
  /** Price per month when billed yearly / monthly (0 = free). */
  yearly: number;
  monthly: number;
  features: RadioPlanFeature[];
  /** What the plan includes, for comparing plans (default `features`, which may be a shorter card list). */
  compare?: RadioPlanFeature[];
  /** The ladder of a columns block: every feature of every plan, ticked or faded. */
  ladder?: { label: string; on: boolean }[];
}
export const radioPlanPrice = (p: RadioPlanOption, yearly: boolean): number => (yearly ? p.yearly : p.monthly);
/** What a move from `from` to `to` adds and removes. */
export function planDiff(from: RadioPlanOption, to: RadioPlanOption): { add: string[]; remove: string[] } {
  const all = (p: RadioPlanOption) => p.compare ?? p.features;
  const has = (p: RadioPlanOption, label: string) => all(p).some((f) => f.label === label);
  return {
    add: all(to).filter((f) => f.gain !== false && !has(from, f.label)).map((f) => f.label),
    remove: all(from).filter((f) => !has(to, f.label)).map((f) => f.label),
  };
}
export type PlanMove = 'stay' | 'upgrade' | 'downgrade';
export const planMove = (from: RadioPlanOption, to: RadioPlanOption): PlanMove => (from.value === to.value ? 'stay' : to.yearly > from.yearly ? 'upgrade' : 'downgrade');
/** What is charged today for a move: an upgrade pays the period, a downgrade or staying pays nothing. */
export const planDue = (from: RadioPlanOption, to: RadioPlanOption, yearly: boolean): number => (planMove(from, to) === 'upgrade' ? (yearly ? to.yearly * 12 : to.monthly) : 0);

/* ── defaults and payment methods ──────────────────────────────────────── */

/** One option of a "default" setting: a person, a calendar, a card. */
export interface DefaultChoice {
  value: string;
  label: string;
  /** Role dot-tag (people). */
  role?: string;
  roleTone?: 'plain' | 'ent';
  badge?: string;
  detail: string;
  /** A shorter second line for the compact and tile layouts (a role, "Connected"). */
  short?: string;
  /** A photo (people) or a built-in demo mark (apps). */
  src?: string;
  initials?: string;
  mark?: string;
  disabled?: boolean;
  reason?: string;
}
export interface PaymentMethod {
  value: string;
  /** Built-in demo mark: visa, mastercard, paypal, amex, applepay, googlepay. */
  mark: string;
  label: string;
  last?: string;
  detail: string;
  disabled?: boolean;
  reason?: string;
  /** Face colour of the wallet card. */
  face?: string;
  expires?: string;
}
export const paymentName = (m: PaymentMethod): string => (m.last ? `${m.label} •••• ${m.last}` : m.label);

/** A person (or "keep it with me") who can take over: the options of the radio-card blocks. */
export interface HandOffOption {
  value: string;
  label: string;
  /** Muted role under the name. */
  role?: string;
  badge?: string;
  description: string;
  src?: string;
  initials?: string;
  /** Footer words of the faces block: a bold start and the rest. */
  summary?: { strong?: string; text?: string };
}

/** A named slot in a translated sentence: pass `slot('amount')` as the value, then split with `slotParts`. */
export const slot = (name: string): string => `\u0001${name}\u0001`;
/** Splits a sentence built with `slot()` into plain text and `{ slot }` parts, in order. */
export function slotParts(text: string): Array<string | { slot: string }> {
  return text
    .split('\u0001')
    .map((part, i) => (i % 2 ? { slot: part } : part))
    .filter((part) => part !== '');
}
