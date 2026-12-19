/**
 * The account and people blocks (account menu, switch account, people picker):
 * the data they draw, the small pure rules (matching, summaries, plans, usage,
 * roll digits) and the few DOM helpers both frameworks share (the sliding
 * highlight, the segmented thumb, the shared-element move). The frameworks own
 * the markup and the state; nothing here touches a framework.
 */

import { motionEasing, motionTiming, prefersReducedMotion } from '../motion';

/* ── data ───────────────────────────────────────────────────────── */

/** Tint of a letter mark or a glyph square. */
export type AccountTone = 'brand' | 'violet' | 'success' | 'warning';

/** A plan the account can be on. */
export type AccountPlan = 'pro' | 'team' | 'business';

/** The signed-in person the account menus are about. */
export interface AccountUser {
  name: string;
  email: string;
  /** Photo. Without one the first letter of the name is the mark. */
  img?: string | undefined;
  /** Tokens used this month. */
  used: number;
  /** Tokens the plan allows a month. */
  cap: number;
  /** The plan the account is on. Default `pro`. */
  plan?: AccountPlan | undefined;
}

/** One account of the switcher: a person (photo) or a company (letter mark). */
export interface AccountEntry {
  id: string;
  name: string;
  email: string;
  img?: string | undefined;
  /** The letter of a company mark. Default: the first letter of the name. */
  mark?: string | undefined;
  tone?: AccountTone | undefined;
  /** A one-word kind, shown beside the name in the rail look. */
  kind?: string | undefined;
  /** Unread items waiting in the account. */
  unread?: number | undefined;
}

/** The glyph of a group square in the pickers. */
export type PickerGlyph = 'field' | 'design' | 'favourites' | 'team';

/** A person or a group the pickers choose from. */
export interface PickerEntry {
  id: string;
  name: string;
  /** The address of a person, the head count of a group. */
  meta: string;
  img?: string | undefined;
  /** Set on a group: its square carries this glyph. */
  glyph?: PickerGlyph | undefined;
  tone?: AccountTone | undefined;
  group?: boolean | undefined;
}

/** What a shared item gives one member. */
export type MemberRole = 'view' | 'edit';

/** A member of the roles look: who, with which access. */
export interface RoleMember {
  id: string;
  role: MemberRole;
}

export interface AccountTier {
  id: Exclude<AccountPlan, 'pro'>;
  /** Price a month when billed monthly, and when billed yearly. */
  monthly: number;
  yearly: number;
  /** Tokens a month. */
  cap: number;
  /** Seats, `0` for unlimited. */
  seats: number;
  /** What the tier adds beyond the tokens, shown after them. */
  extra?: string | undefined;
}

export const defaultAccountUser: AccountUser = {
  name: 'Sam Rivera',
  email: 'sam@orvain.dev',
  used: 12000,
  cap: 20000,
  plan: 'pro',
};

export const defaultAccounts: AccountEntry[] = [
  { id: 'me', name: 'Sam Rivera', email: 'sam@orvain.dev', kind: 'Personal', unread: 0 },
  { id: 'nw', name: 'Northwind', email: 'sam.rivera@northwind.co', mark: 'N', tone: 'brand', kind: 'Work', unread: 3 },
  { id: 'lm', name: 'Lumen Studio', email: 'hello@lumen.studio', mark: 'L', tone: 'violet', kind: 'Client', unread: 12 },
];

export const defaultPickerEntries: PickerEntry[] = [
  { id: 'field', name: 'Field team', meta: '8 people', glyph: 'field', tone: 'warning', group: true },
  { id: 'design', name: 'Design team', meta: '6 people', glyph: 'design', tone: 'violet', group: true },
  { id: 'fav', name: 'Favourites', meta: '4 people', glyph: 'favourites', tone: 'brand', group: true },
  { id: 'ana', name: 'Ana Ruiz', meta: 'ana@orvain.dev' },
  { id: 'milan', name: 'Milan Novak', meta: 'milan@orvain.dev' },
  { id: 'ava', name: 'Ava Chen', meta: 'ava@orvain.dev' },
  { id: 'jordan', name: 'Jordan Lee', meta: 'jordan@orvain.dev' },
  { id: 'sarah', name: 'Sarah Kim', meta: 'sarah@orvain.dev' },
  { id: 'shima', name: 'Shima Rahimi', meta: 'shima@orvain.dev' },
  { id: 'amelia', name: 'Amelia Brooks', meta: 'amelia@orvain.dev' },
];

export const defaultAccountTiers: AccountTier[] = [
  { id: 'team', monthly: 24, yearly: 19, cap: 100000, seats: 5 },
  { id: 'business', monthly: 48, yearly: 38, cap: 500000, seats: 0 },
];

/* ── pure rules ─────────────────────────────────────────────────── */

export function formatAccountNumber(n: number): string {
  return Number(n).toLocaleString('en-US');
}

/** How full the allowance is, 0 to 1, three decimals. */
export function usageFraction(used: number, cap: number): number {
  if (!(cap > 0)) return 0;
  return Math.min(1, Math.max(0, Math.round((used / cap) * 1000) / 1000));
}

export function isEmailAddress(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

/** The letter a company mark shows. */
export function accountInitial(entry: { name: string; mark?: string | undefined }): string {
  return (entry.mark ?? entry.name.trim().charAt(0)).toUpperCase();
}

/** A name for an account typed as an address: `sam@northwind.co` becomes `Northwind`. */
export function accountNameFromEmail(email: string): string {
  const domain = email.trim().split('@')[1]?.split('.')[0] ?? '';
  return domain.charAt(0).toUpperCase() + domain.slice(1);
}

/** Where `query` sits in `name` (case-insensitive), or `null`. For the underlined match. */
export function matchRange(name: string, query: string): [number, number] | null {
  const q = query.trim();
  if (!q) return null;
  const i = name.toLowerCase().indexOf(q.toLowerCase());
  return i < 0 ? null : [i, i + q.length];
}

/** The entries whose name holds `query`. An empty query keeps them all. */
export function filterPickerEntries(entries: readonly PickerEntry[], query: string): PickerEntry[] {
  const q = query.trim().toLowerCase();
  return q ? entries.filter((e) => e.name.toLowerCase().includes(q)) : [...entries];
}

/** Sorts by name, A to Z or Z to A, without touching the input. */
export function sortPickerEntries<T extends { name: string }>(entries: readonly T[], descending: boolean): T[] {
  return [...entries].sort((a, b) => (descending ? b.name.localeCompare(a.name) : a.name.localeCompare(b.name)));
}

/** The other account a refresh finds new items in: the first one that already has some, else the first. */
export function refreshTarget(accounts: readonly AccountEntry[], currentId: string): AccountEntry | undefined {
  const others = accounts.filter((a) => a.id !== currentId);
  return others.find((a) => (a.unread ?? 0) > 0) ?? others[0];
}

/** The next index of a roving group, by arrow, Home or End; wraps. `null` when the key is not one. */
export function radioTarget(key: string, index: number, count: number): number | null {
  if (count < 1) return null;
  if (key === 'ArrowRight' || key === 'ArrowDown') return (index + 1) % count;
  if (key === 'ArrowLeft' || key === 'ArrowUp') return (index - 1 + count) % count;
  if (key === 'Home') return 0;
  if (key === 'End') return count - 1;
  return null;
}

/* ── DOM helpers ────────────────────────────────────────────────── */


/** Milliseconds the motion takes: nothing when the person asked for less motion. */
export function accountMs(n: number): number {
  return prefersReducedMotion() ? 0 : n;
}

function isRenderedElement(el: Element | null | undefined): el is HTMLElement {
  if (!el || !(el instanceof HTMLElement)) return false;
  return el.offsetParent !== null && getComputedStyle(el).visibility !== 'hidden';
}

/** Moves the glider (the one highlight) over `target`, measured against `host`. */
function placeGlider(glider: HTMLElement, target: HTMLElement, host: HTMLElement, snap = false): void {
  const a = host.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  const x = b.left - a.left - host.clientLeft + host.scrollLeft;
  const y = b.top - a.top - host.clientTop + host.scrollTop;
  const jump = snap || glider.dataset.on !== 'true';
  if (jump) glider.style.transition = 'none';
  glider.style.width = `${b.width}px`;
  glider.style.height = `${b.height}px`;
  glider.style.transform = `translate(${x}px, ${y}px)`;
  if (jump) {
    void glider.offsetWidth;
    glider.style.transition = '';
  }
  glider.dataset.on = 'true';
}

export interface GliderHandle {
  /** Slides to `target`, or rests when it can't be pointed at. */
  to(target: HTMLElement | null | undefined): void;
  rest(): void;
  destroy(): void;
}

/**
 * One highlight that slides to the row you point at or focus with the keyboard.
 * `selector` names the rows; disabled rows (`aria-disabled`) and rows that are
 * not drawn are skipped.
 */
export function attachGlider(host: HTMLElement, glider: HTMLElement, selector: string): GliderHandle {
  const ok = (t: Element | null): t is HTMLElement =>
    !!t && host.contains(t) && isRenderedElement(t) && t.getAttribute('aria-disabled') !== 'true';
  const rest = () => {
    glider.dataset.on = 'false';
  };
  const to = (t: HTMLElement | null | undefined) => {
    if (t && ok(t)) placeGlider(glider, t, host);
    else rest();
  };
  const over = (e: Event) => to((e.target as Element).closest<HTMLElement>(selector));
  const focus = (e: FocusEvent) => {
    const t = (e.target as Element).closest<HTMLElement>(selector);
    if (t && ok(t) && t.matches(':focus-visible')) placeGlider(glider, t, host);
  };
  const out = (e: FocusEvent) => {
    if (!host.contains(e.relatedTarget as Node | null)) rest();
  };
  host.addEventListener('pointerover', over);
  host.addEventListener('pointerleave', rest);
  host.addEventListener('focusin', focus);
  host.addEventListener('focusout', out);
  return {
    to,
    rest,
    destroy() {
      host.removeEventListener('pointerover', over);
      host.removeEventListener('pointerleave', rest);
      host.removeEventListener('focusin', focus);
      host.removeEventListener('focusout', out);
    },
  };
}

/** Slides the white thumb of a segmented capsule or an account rail under the checked button. */
export function layoutThumb(host: HTMLElement, thumb: HTMLElement, snap = false): void {
  const checked = host.querySelector<HTMLElement>(':scope > [aria-checked="true"]');
  if (!checked) return;
  if (snap) thumb.style.transition = 'none';
  thumb.style.width = `${checked.offsetWidth}px`;
  if (host.dataset.rail === 'true') {
    thumb.style.height = `${checked.offsetHeight}px`;
    thumb.style.transform = `translate(${checked.offsetLeft}px, ${checked.offsetTop}px)`;
  } else {
    thumb.style.transform = `translateX(${checked.offsetLeft}px)`;
  }
  if (snap) {
    void thumb.offsetWidth;
    thumb.style.transition = '';
  }
}

/** Plays `node` from where `from` was to where it is now (the shared-element move). */
export function flipFrom(node: HTMLElement | null | undefined, from: DOMRect | null | undefined, duration?: number): void {
  if (!node || !from || prefersReducedMotion() || typeof node.animate !== 'function') return;
  const to = node.getBoundingClientRect();
  if (!to.width) return;
  node.animate(
    [
      { transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width})`, transformOrigin: '0 0' },
      { transform: 'none', transformOrigin: '0 0' },
    ],
    duration === undefined ? motionTiming(node, 'slowest', 'standard') : { duration, easing: motionEasing(node, 'standard') },
  );
}

/** Where a panel opens: left edge (px) inside `host`, the top, and the pointer origin for its scale-in. */
export function panelPosition(
  host: DOMRect,
  anchor: DOMRect,
  width: number,
  align: 'start' | 'center' | 'end' = 'start',
  gap = 8,
): { left: number; top: number; origin: number } {
  let left = align === 'center' ? anchor.left - host.left + anchor.width / 2 - width / 2 : align === 'end' ? anchor.right - host.left - width : anchor.left - host.left;
  left = Math.max(0, Math.min(left, host.width - width));
  return { left, top: anchor.bottom - host.top + gap, origin: anchor.left - host.left + Math.min(anchor.width, 60) / 2 - left };
}

/** A message cut at its `{slots}`: text parts and the names of the slots between them. */
export function splitSlots(message: string): { text?: string; slot?: string }[] {
  return message
    .split(/(\{\w+\})/)
    .filter((p) => p !== '')
    .map((p) => {
      const m = /^\{(\w+)\}$/.exec(p);
      return m ? { slot: m[1] as string } : { text: p };
    });
}

/** The part of a keyboard event the account panels' key handlers read (the same in both frameworks). */
export interface AccountKeyEvent {
  key: string;
  target: EventTarget | null;
  metaKey: boolean;
  ctrlKey: boolean;
  altKey: boolean;
  preventDefault(): void;
  stopPropagation(): void;
}
