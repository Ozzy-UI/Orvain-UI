/**
 * The switch blocks' shared model: connectable apps, the filter and search that
 * pick which to show, and the connect flow's states. Pure functions on plain
 * data, so React and Vue draw the same blocks.
 */

/** A connectable app. `app` keys the demo logo (see the switch blocks' kit). */
export interface SwitchApp {
  key: string;
  label: string;
  /** The category, drawn as a dot-tag. */
  tag?: string | undefined;
  description: string;
  /** The logo key; omitted: a plain tile. */
  app?: string | undefined;
  /** Picture for the tile instead of a built-in mark. */
  logoSrc?: string | undefined;
  /** Connected when the block opens. */
  checked?: boolean | undefined;
  /** What it will be able to do: the lines of the consent step. */
  scopes?: string[] | undefined;
  /** Who connected it and when, for an app that already is. */
  connectedBy?: string | undefined;
  /** The first connect attempt fails, so the retry line can be seen. */
  failOnce?: boolean | undefined;
}

export type AppFilter = 'all' | 'on' | 'off';

/** Does this app match a search? Label and category, case-insensitive. */
export function appMatches(app: Pick<SwitchApp, 'label' | 'tag'>, query: string): boolean {
  const q = query.trim().toLowerCase();
  return !q || `${app.label} ${app.tag ?? ''}`.toLowerCase().includes(q);
}

/** Does the filter keep an app in this state? */
export function appInFilter(filter: AppFilter, on: boolean): boolean {
  return filter === 'all' || (filter === 'on' ? on : !on);
}

/** The state of one app while its switch runs. */
export type ConnectPhase = 'idle' | 'connecting' | 'disconnecting' | 'failed' | 'asking';

/** The apps that are on and not mid-flight: the number a count shows. */
export function connectedCount(on: Record<string, boolean>, busy: Record<string, boolean>): number {
  return Object.keys(on).filter((k) => on[k] && !busy[k]).length;
}

/* ── email preferences ───────────────────────────────────────────────────── */

export type EmailFrequency = 'daily' | 'weekly' | 'monthly';
export const EMAIL_FREQUENCIES: readonly EmailFrequency[] = ['daily', 'weekly', 'monthly'];

/** One email setting. `I` is the icon type of the framework that draws it. */
export interface EmailPref<I = unknown> {
  key: string;
  label: string;
  description: string;
  icon?: I | undefined;
  /** On when the block opens. */
  on?: boolean | undefined;
  /** Required: stays on, says why when pressed. */
  locked?: boolean | undefined;
  /** The row carries a frequency (daily, weekly or monthly) starting at this value. */
  frequency?: EmailFrequency | undefined;
  /** The weekdays (0 = Monday) it lands on when it has no frequency. */
  days?: number[] | undefined;
  /** Its weekly rate is a rough one: the forecast row says "About 4 a week". */
  approx?: boolean | undefined;
  /** Which of the four forecast colours it draws in (0 to 3). */
  tone?: 0 | 1 | 2 | 3 | undefined;
}
export interface EmailGroup<I = unknown> {
  label: string;
  rows: EmailPref<I>[];
}

/** The weekdays (0 = Monday) an email lands on this week. */
export function forecastDays(pref: Pick<EmailPref, 'locked' | 'days'>, on: boolean, frequency?: EmailFrequency): number[] {
  if (!on || pref.locked) return [];
  if (frequency) return frequency === 'daily' ? [0, 1, 2, 3, 4] : frequency === 'weekly' ? [0] : [];
  return pref.days ?? [];
}

/** How many emails a week the settings send, for the weekly total. */
export function forecastTotal(rows: readonly EmailPref[], state: Record<string, boolean>, frequency: EmailFrequency): number {
  return rows.reduce((n, r) => n + forecastDays(r, !!state[r.key], r.frequency ? frequency : undefined).length, 0);
}

/** The optional rows that are on, for the footer count. */
export function optionalOn(rows: readonly EmailPref[], state: Record<string, boolean>): number {
  return rows.filter((r) => !r.locked && state[r.key]).length;
}

/* ── connected accounts ──────────────────────────────────────────────────── */

export type AccountStatus = 'ok' | 'pause' | 'bad';
export interface Account {
  key: string;
  label: string;
  handle: string;
  /** The logo key (see the switch blocks' kit). */
  app?: string | undefined;
  status: AccountStatus;
  /** "Synced 1h ago", "Paused 3d ago", "Stopped 2d ago". */
  meta: string;
  /** Why a broken account stopped. */
  why?: string | undefined;
}

/** An account offered by the Connect account menu. */
export type AccountSuggestion = Pick<Account, 'key' | 'label' | 'handle' | 'app'>;

export function accountCounts(accounts: readonly Pick<Account, 'status'>[]): Record<AccountStatus, number> {
  const out: Record<AccountStatus, number> = { ok: 0, pause: 0, bad: 0 };
  for (const a of accounts) out[a.status] += 1;
  return out;
}

/* ── notification settings ───────────────────────────────────────────────── */

export const NOTIFY_CHANNELS = ['email', 'push', 'sms'] as const;
export type NotifyChannel = (typeof NOTIFY_CHANNELS)[number];

/** What one channel sends for an event: email and push take a title and a line, SMS one text. */
export interface NotifyPreview {
  email: [string, string];
  push: [string, string];
  sms: string;
}
export interface NotifyEvent {
  key: string;
  label: string;
  description: string;
  /** On for [email, push, sms] when the block opens. */
  on: [boolean, boolean, boolean];
  preview?: NotifyPreview | undefined;
}
export interface NotifyGroup {
  label: string;
  rows: NotifyEvent[];
}

/** How many switches are on; with `masters`, a channel that is off is not counted. */
export function notifyOn(on: Record<string, boolean[]>, masters?: Record<NotifyChannel, boolean>): number {
  return Object.values(on).reduce((n, row) => n + row.filter((v, j) => v && (!masters || masters[NOTIFY_CHANNELS[j]!])).length, 0);
}

/** The next cell of the notification grid for an arrow key, Home or End; null when the key does nothing. */
export function gridStep(key: string, ctrl: boolean, row: number, col: number, rows: number, cols: number): [number, number] | null {
  switch (key) {
    case 'ArrowRight': return [row, Math.min(cols - 1, col + 1)];
    case 'ArrowLeft': return [row, Math.max(0, col - 1)];
    case 'ArrowDown': return [Math.min(rows - 1, row + 1), col];
    case 'ArrowUp': return [Math.max(0, row - 1), col];
    case 'Home': return ctrl ? [0, 0] : [row, 0];
    case 'End': return ctrl ? [rows - 1, cols - 1] : [row, cols - 1];
    default: return null;
  }
}

/* ── data & privacy ──────────────────────────────────────────────────────── */

/** One data point a consent sends, as a chip of the receipt. `I` is the icon type of the framework. */
export interface ConsentChip<I = unknown> {
  icon?: I | undefined;
  label: string;
}
/** An optional step the row asks before a switch turns off for good. */
export interface ConsentConfirm {
  title: string;
  text: string;
  keep: string;
  go: string;
}
export interface Consent<I = unknown> {
  key: string;
  label: string;
  description: string;
  icon?: I | undefined;
  /** On when the block opens. */
  on?: boolean | undefined;
  /** Required: stays on, focusable, says why when pressed. */
  required?: boolean | undefined;
  /** Why it cannot be turned off. */
  why?: string | undefined;
  /** The disclosure under the row: a label and the data points it lists. */
  more?: { label: string; items: string[] } | undefined;
  /** What it sends, for the receipt. */
  chips?: ConsentChip<I>[] | undefined;
  /** A phrase for the receipt sentence ("how you use the app"). */
  gist?: string | undefined;
  /** Turning it off asks first. */
  destroy?: ConsentConfirm | undefined;
  /** On at the Balanced level (the levels look). */
  balanced?: boolean | undefined;
}

export type SharingLevel = 'essential' | 'balanced' | 'everything';
export const SHARING_LEVELS: readonly SharingLevel[] = ['essential', 'balanced', 'everything'];

/** The optional rows (not required). */
export const optionalConsents = <T extends Pick<Consent, 'required'>>(rows: readonly T[]): T[] => rows.filter((r) => !r.required);

/** The switch values a level sets (required rows are left out). */
export function levelValues(level: SharingLevel, rows: readonly Pick<Consent, 'key' | 'required' | 'balanced'>[]): Record<string, boolean> {
  return Object.fromEntries(optionalConsents(rows).map((r) => [r.key, level === 'everything' ? true : level === 'balanced' ? !!r.balanced : false]));
}

/** The level the switches match exactly, or null ("Custom"). */
export function matchLevel(on: Record<string, boolean>, rows: readonly Pick<Consent, 'key' | 'required' | 'balanced'>[]): SharingLevel | null {
  return SHARING_LEVELS.find((l) => Object.entries(levelValues(l, rows)).every(([k, v]) => !!on[k] === v)) ?? null;
}

/** The receipt's sentence tail: " plus a, b and c" or ", nothing else". */
export function joinGists(gists: readonly string[], and: string): string {
  return gists.length > 1 ? `${gists.slice(0, -1).join(', ')}${and}${gists[gists.length - 1]}` : (gists[0] ?? '');
}

/* ── switch card and integration card ────────────────────────────────────── */

/** A booked trip on the week strip: days are 1-based (1 = Monday). */
export interface WeekTrip {
  label: string;
  start: number;
  end: number;
}
/** A project new tasks can go to, with its open task count. */
export interface AppProject {
  name: string;
  open: number;
}
/** A service under an integration row. */
export interface AppService {
  key: string;
  label: string;
  description: string;
  /** The logo key. */
  app: string;
  on?: boolean | undefined;
  /** Turning it off asks first. */
  destroy?: ConsentConfirm | undefined;
}

/** The app a single switch card or integration row is about. */
export interface CardApp {
  label: string;
  /** The category, drawn as a dot-tag. */
  tag?: string | undefined;
  description: string;
  /** The logo key (see the switch blocks' kit). */
  app?: string | undefined;
  /** Where its data lands ("Work calendar"). */
  where?: string | undefined;
}
