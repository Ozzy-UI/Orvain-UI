/**
 * The checkbox blocks' shared model: tri-state marks, row selection with
 * shift-range, signed money, permission groups and presets, weekly notification
 * load. Pure functions on plain data, so React and Vue draw the same blocks.
 */

/** A checkbox mark: on, off, or mixed (a parent whose children disagree). */
export type CheckMark = boolean | 'mixed';

/** The `aria-checked` value of a mark. */
export const ariaChecked = (mark: CheckMark): 'true' | 'false' | 'mixed' =>
  mark === 'mixed' ? 'mixed' : mark ? 'true' : 'false';

/** The mark of a parent over its children (APG): on when all, mixed when some, off when none. */
export function checkMarkOf(children: readonly boolean[]): CheckMark {
  const on = children.filter(Boolean).length;
  if (on === 0) return false;
  return on === children.length ? true : 'mixed';
}

/** What activating a parent does: a full parent clears its children, anything else sets them all. */
export const parentTarget = (mark: CheckMark): boolean => mark !== true;

/** The keys from `from` to `to` inclusive, in the order of `keys` (either direction). */
function rangeBetween(keys: readonly string[], from: string, to: string): string[] {
  const a = keys.indexOf(from);
  const b = keys.indexOf(to);
  if (a < 0 || b < 0) return [to];
  return keys.slice(Math.min(a, b), Math.max(a, b) + 1);
}

/* ── row selection (tables) ─────────────────────────────────────────────── */

export interface RowSelection {
  /** The selected keys. */
  keys: string[];
  /** The last row touched, where a shift-range starts. */
  anchor: string | null;
}

export const emptySelection = (): RowSelection => ({ keys: [], anchor: null });

/** Toggles a row; with `range` set, every visible row from the anchor to this one takes the new state. */
export function toggleRow(sel: RowSelection, visible: readonly string[], key: string, range = false): RowSelection {
  const want = !sel.keys.includes(key);
  const set = new Set(sel.keys);
  const span = range && sel.anchor !== null && visible.includes(sel.anchor) ? rangeBetween(visible, sel.anchor, key) : [key];
  span.forEach((k) => (want ? set.add(k) : set.delete(k)));
  return { keys: [...set], anchor: key };
}

/** Select-all over the visible rows: clears them when all are selected, else selects them all. */
export function toggleAllRows(sel: RowSelection, visible: readonly string[]): RowSelection {
  const every = visible.length > 0 && visible.every((k) => sel.keys.includes(k));
  const set = new Set(sel.keys);
  visible.forEach((k) => (every ? set.delete(k) : set.add(k)));
  return { keys: [...set], anchor: null };
}

/** Select-all over a subset (a week's rows). */
export const toggleRowGroup = toggleAllRows;

/** Drops selected keys that are no longer visible (after a filter). */
export function pruneSelection(sel: RowSelection, visible: readonly string[]): RowSelection {
  const keys = sel.keys.filter((k) => visible.includes(k));
  return { keys, anchor: sel.anchor !== null && visible.includes(sel.anchor) ? sel.anchor : null };
}

/** The mark of a select-all box over `keys`. */
export const selectionMark = (sel: RowSelection, keys: readonly string[]): CheckMark =>
  keys.length ? checkMarkOf(keys.map((k) => sel.keys.includes(k))) : false;

/* ── money and numbers ──────────────────────────────────────────────────── */

/** "$2,400.00", or with `signed` "+$64.20" / "−$2,400.00" (a true minus). Zero is never signed. */
export function formatMoney(amount: number, signed = false, locale = 'en-US', currency = '$'): string {
  const rounded = Math.round(amount * 100) / 100;
  const sign = rounded < 0 ? '−' : signed && rounded > 0 ? '+' : '';
  return `${sign}${currency}${Math.abs(rounded).toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/** "$1,240" (whole money). */
export const formatWhole = (amount: number, locale = 'en-US', currency = '$'): string =>
  `${currency}${Math.round(amount).toLocaleString(locale)}`;

/* ── permission groups ──────────────────────────────────────────────────── */

export interface PermissionItem {
  /** Unique across the groups: presets and changes are keyed by it. */
  key: string;
  label: string;
  /** Granted at first. */
  checked?: boolean;
  /** Always on and not changeable (announced as read only). */
  readOnly?: boolean;
  /** Not available (skipped by Tab, left out of the group's count). */
  disabled?: boolean;
  /** Why it is read only or disabled ("Owners only"). */
  note?: string;
  /** A destructive permission, tagged when the group is opened (rings). */
  sensitive?: boolean;
}

export interface PermissionGroup<TIcon = unknown> {
  key: string;
  label: string;
  description?: string;
  icon?: TIcon;
  tone?: IconTone;
  items: PermissionItem[];
}

/** What is granted, by permission key. */
export type PermissionState = Record<string, boolean>;

export const permissionState = (groups: readonly PermissionGroup<unknown>[]): PermissionState => {
  const out: PermissionState = {};
  groups.forEach((g) => g.items.forEach((i) => (out[i.key] = !!i.checked)));
  return out;
};

const grantable = (g: PermissionGroup<unknown>) => g.items.filter((i) => !i.disabled);

export const permissionMark = (g: PermissionGroup<unknown>, state: PermissionState): CheckMark =>
  checkMarkOf(grantable(g).map((i) => !!state[i.key]));

/** [granted, grantable] of a group. */
export function permissionCount(g: PermissionGroup<unknown>, state: PermissionState): [number, number] {
  const a = grantable(g);
  return [a.filter((i) => state[i.key]).length, a.length];
}

/** Grants or clears a whole group, leaving read-only and disabled permissions alone. */
export function togglePermissionGroup(g: PermissionGroup<unknown>, state: PermissionState): PermissionState {
  const on = parentTarget(permissionMark(g, state));
  const next = { ...state };
  g.items.forEach((i) => {
    if (!i.readOnly && !i.disabled) next[i.key] = on;
  });
  return next;
}

/** The preset's value for every key it names; keys it does not name stay as they are. */
export type PermissionPreset = Record<string, boolean>;

/** Keys whose current value differs from the preset. */
export function permissionChanges(groups: readonly PermissionGroup<unknown>[], preset: PermissionPreset, state: PermissionState): string[] {
  const out: string[] = [];
  groups.forEach((g) => g.items.forEach((i) => i.key in preset && !!preset[i.key] !== !!state[i.key] && out.push(i.key)));
  return out;
}

/** The permissions a preset sets, in reading order (for the cascade). */
export function presetKeys(groups: readonly PermissionGroup<unknown>[], preset: PermissionPreset): string[] {
  return groups.flatMap((g) => g.items.filter((i) => i.key in preset && !i.readOnly && !i.disabled).map((i) => i.key));
}

/* ── notification load ──────────────────────────────────────────────────── */

export interface LoadTopic<TIcon = unknown> {
  key: string;
  label: string;
  description: string;
  icon?: TIcon;
  tone?: IconTone;
  /** Short name in the legend ("Mentions"). */
  legend?: string;
  /** On at first. */
  checked?: boolean;
  /** The frequency at first. */
  frequency?: string;
  /** Notifications a week at each frequency. */
  rates: Record<string, number>;
  /** The only frequency allowed (security alerts): the others are disabled. */
  only?: string;
  /** Said beside the options when `only` is set. */
  onlyHint?: string;
}

export interface LoadState {
  on: boolean;
  frequency: string;
}

export const loadState = (topics: readonly LoadTopic<unknown>[], fallback: string): Record<string, LoadState> => {
  const out: Record<string, LoadState> = {};
  topics.forEach((t) => (out[t.key] = { on: !!t.checked, frequency: t.frequency ?? t.only ?? fallback }));
  return out;
};

export const topicLoad = (t: LoadTopic<unknown>, s: LoadState | undefined): number => (s?.on ? (t.rates[s.frequency] ?? 0) : 0);

export const totalLoad = (topics: readonly LoadTopic<unknown>[], state: Record<string, LoadState>): number =>
  topics.reduce((sum, t) => sum + topicLoad(t, state[t.key]), 0);

/* ── choice cards, plan receipt, scopes ─────────────────────────────────── */

export type IconTone = 'ink' | 'blue' | 'violet' | 'green' | 'orange';

/** A card the user ticks: an add-on, a connected app. */
export interface ChoiceItem<TIcon = unknown> {
  key: string;
  label: string;
  /** A small "New" tag after the label. */
  badge?: string;
  /** A plain tag after the label ("Personal"). */
  tag?: string;
  description: string;
  /** The icon of its square (feature cards). */
  icon?: TIcon;
  tone?: IconTone;
  /** A built-in demo logo ("github", "figma"…); `logoSrc` takes a picture instead. */
  app?: string;
  logoSrc?: string;
  checked?: boolean;
  /** Ticked and fixed: part of the plan, set by an admin. */
  readOnly?: boolean;
  /** Not available: dashed and empty, still focusable so the reason can be read. */
  disabled?: boolean;
  /** The tag on a read-only card ("Included", "Managed"). */
  readOnlyTag?: string;
  /** The tag on a disabled card ("Enterprise"). */
  disabledTag?: string;
  /** Said when someone tries a read-only or disabled card. */
  reason?: string;
  /** A monthly price in whole currency units (receipt, configure). */
  price?: number;
  /** A status line under the name (tiles). */
  status?: string;
}

export const choiceOn = (c: ChoiceItem<unknown>, checked: boolean): boolean => (c.readOnly ? true : c.disabled ? false : checked);

/** The change of a plan against what was last paid for. */
export interface PlanDelta {
  total: number;
  change: number;
}

export function planTotal(base: number, items: readonly ChoiceItem<unknown>[], on: Record<string, boolean>, priceOf?: (item: ChoiceItem<unknown>) => number): number {
  return base + items.reduce((sum, i) => (on[i.key] && !i.readOnly ? sum + (priceOf ? priceOf(i) : (i.price ?? 0)) : sum), 0);
}

/* ── transactions (tables) ──────────────────────────────────────────────── */

export interface TransactionRow<TIcon = unknown> {
  key: string;
  name: string;
  /** Display date ("Mar 15, 2026"). */
  date: string;
  /** Signed: money in is positive. */
  amount: number;
  category?: string;
  icon?: TIcon;
  tone?: IconTone;
  /** The week group it belongs to (running total). */
  group?: string;
}

export const rowsIn = (rows: readonly TransactionRow<unknown>[]) => rows.filter((r) => r.amount > 0);
export const rowsOut = (rows: readonly TransactionRow<unknown>[]) => rows.filter((r) => r.amount < 0);
export const sumRows = (rows: readonly TransactionRow<unknown>[]) => Math.round(rows.reduce((s, r) => s + r.amount, 0) * 100) / 100;

/* ── preferences ────────────────────────────────────────────────────────── */

/** One choice of a preference list. */
export interface PreferenceItem<TIcon = unknown> {
  key: string;
  label: string;
  /** Muted words after the label ("(Weekly)"). */
  sub?: string;
  /** A small "New" tag after the label. */
  badge?: string;
  description: string;
  /** A ghost button beside the row ("Manage topics"). */
  link?: string;
  icon?: TIcon;
  tone?: IconTone;
  checked?: boolean;
  /** Required: on and fixed (announced as read only). */
  readOnly?: boolean;
  /** Not available: skipped by Tab. */
  disabled?: boolean;
  /** Why it is read only ("Required by your workspace"). */
  note?: string;
}

/** A column of the channels matrix. */
export interface ChannelItem<TIcon = unknown> {
  key: string;
  label: string;
  icon?: TIcon;
  tone?: IconTone;
  /** A built-in demo logo ("discord") in place of the icon. */
  app?: string;
  /** Said after the topic in a cell's name ("by email", "on Discord"). */
  of: string;
  /** The chip of the narrow layout ("All email"). */
  allLabel?: string;
}

/** Checked state of a channels matrix, `topic:channel` → on. */
export type ChannelState = Record<string, boolean>;
export const channelKey = (topic: string, channel: string): string => `${topic}:${channel}`;
export const channelMark = (topics: readonly { key: string }[], channel: string, state: ChannelState): CheckMark =>
  checkMarkOf(topics.map((t) => !!state[channelKey(t.key, channel)]));
