/* ── Notifications feed: the state of an inbox ──────────────────────────────
   Rows that can be read, archived, snoozed (and come back), reacted to,
   answered (a join request, a reply), handled (the "Needs you" cards) or folded
   into stacks, with Undo for the ones that remove something. Plain TypeScript
   observed through `subscribe` / `getSnapshot` (React `useSyncExternalStore`,
   Vue a `shallowRef`). It builds no markup: the views draw the rows and put
   words on the toast and announcement `kind`s. */
import { TaStore, taReducedMotion } from '../textAreas/store';
import type { FeedSeg } from '../activityFeed';

/** The six looks of the family. */
export type NfVariant = 'tabbed' | 'live' | 'open' | 'sorted' | 'needs' | 'later';

export type NfSnoozeKey = 'later' | 'tomorrow' | 'week';
/** What a "Needs you" card asks of you. */
export type NfNeed = 'join' | 'reply' | 'review';
export type NfTopic = 'men' | 'fol' | 'other';
export type NfKind = 'rx' | 'men' | 'fol' | 'dig' | 'file' | 'other';
export type NfHow = 'accept' | 'decline' | 'done' | 'approve';

export interface NfReaction {
  /** `heart`, `grin` or `smile`: the design system's emoji. */
  emoji: string;
  n: number;
  /** Your reaction is counted in. */
  me?: boolean | undefined;
}

export interface NfFile {
  name: string;
  type: string;
  meta?: string | undefined;
}

/** One notification. */
export interface NfItem {
  id: string;
  /** A face (image URL), two faces folded into a duo, or an icon tile by name. */
  face?: string | undefined;
  duo?: readonly [string, string] | undefined;
  tile?: { icon: 'digest' | 'deploy'; tone: 'violet' | 'green' } | undefined;
  /** Who it is from, for labels. */
  who: string;
  /** The first line: bold names, a channel, an object. */
  sentence: readonly FeedSeg[];
  /** A quiet second line. */
  line?: readonly FeedSeg[] | undefined;
  /** A mention in a grey quote card: `@Ana` in brand ink, then the text. */
  quote?: { mention: string; text: string } | undefined;
  /** The whole message, for the open-in-place panel. */
  full?: string | undefined;
  reactions?: NfReaction[] | undefined;
  /** Open in place, a reaction row: who reacted with what (a face, an emoji, a name). */
  reactors?: readonly (readonly [string, string, string])[] | undefined;
  /** Open in place, a mention: where and when ("#design · 10:11 AM"). */
  where?: string | undefined;
  /** Open in place, a follow: two lines under the name. */
  profile?: readonly [string, string] | undefined;
  /** Open in place, a digest: three figures that roll in. */
  stats?: readonly [number, number, number] | undefined;
  /** A Follow back button. */
  follow?: boolean | undefined;
  following?: boolean | undefined;
  file?: NfFile | undefined;
  /** A post thumbnail on the row. */
  thumb?: boolean | undefined;
  /** Accept / Decline. `joined` holds the answer. */
  join?: boolean | undefined;
  joined?: 'Accepted' | 'Declined' | null | undefined;
  need?: NfNeed | undefined;
  /** When it happened. */
  at: Date;
  unread: boolean;
  topic?: NfTopic | undefined;
  /** Counts under Mentions of the sorted inbox. */
  mention?: boolean | undefined;
  kind?: NfKind | undefined;
  snooze?: NfSnoozeKey | null | undefined;
  /** Came back from a snooze. */
  back?: boolean | undefined;
  /** Archived or handled. */
  gone?: boolean | undefined;
  replied?: string | undefined;
}

export interface NfStack {
  id: string;
  duo: readonly [string, string];
  sentence: readonly FeedSeg[];
  /** `likes` or `followers`: what the line under the sentence counts. */
  noun: 'likes' | 'followers';
  kids: NfItem[];
}

export type NfToastKind = 'archived' | 'snoozed' | 'unsnoozed' | 'allRead' | 'handled' | 'opening' | 'replied' | 'back' | 'none';

export interface NfToast {
  id: number;
  kind: NfToastKind;
  /** The one value the words take: a name, a time, a file. */
  arg: string;
  undo: boolean;
}

export interface NfSay {
  id: number;
  kind: string;
  arg: string;
}

export interface NfState {
  variant: NfVariant;
  items: NfItem[];
  /** Arrivals that wait behind the "N new" pill (live). */
  pending: NfItem[];
  stacks: NfStack[];
  openStacks: string[];
  tab: string;
  selected: string | null;
  /** The row open in place. */
  openId: string | null;
  /** Rows that are collapsing out. */
  leaving: string[];
  /** Rows that were read a moment ago and still sit in New (sorted). */
  linger: string[];
  /** Rows that just arrived, for the brand wash. */
  fresh: string[];
  /** Handled "Needs you" ids, in order. */
  handled: string[];
  now: Date;
  toast: NfToast | null;
  say: NfSay;
  /** Counts up on every arrival so the bell can ring again. */
  ring: number;
}

export const NF_TABS: Record<NfVariant, readonly string[]> = {
  tabbed: ['all', 'men', 'fol'],
  live: ['all', 'men', 'fol'],
  open: ['all', 'men', 'fol'],
  sorted: ['all', 'unread', 'men'],
  needs: [],
  later: ['inbox', 'later'],
};

/** The tabs whose count draws in brand blue. */
export const NF_ACCENT_TABS: Record<NfVariant, readonly string[]> = { tabbed: [], live: [], open: [], sorted: ['unread', 'men'], needs: [], later: ['inbox'] };

const LEAVE_MS = 300;
const LINGER_MS = 700;
const MIN = 60000;

/** Whole minutes since `at`, never below zero. */
export const nfMinutes = (at: Date, now: Date) => Math.max(0, Math.round((now.getTime() - at.getTime()) / MIN));
export const nfSameDay = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

const nfLive = (s: Pick<NfState, 'items'>) => s.items.filter((r) => !r.gone && !r.snooze);
const nfAll = (s: NfState) => [...nfLive(s), ...s.pending];

const topicPass = (tab: string, r: NfItem) => tab === 'all' || r.topic === tab;
const sortedPass = (tab: string, r: NfItem) => tab === 'all' || (tab === 'unread' ? r.unread : !!r.mention);

/** The rows of the open tab. */
export function nfPool(s: NfState): NfItem[] {
  if (s.variant === 'later') return s.tab === 'later' ? s.items.filter((r) => r.snooze && !r.gone) : s.items.filter((r) => !r.snooze && !r.gone);
  if (s.variant === 'sorted') return nfLive(s).filter((r) => sortedPass(s.tab, r) || s.leaving.includes(r.id));
  return nfLive(s).filter((r) => topicPass(s.tab, r));
}

/** The figure on a tab: unread in it (Later counts what is snoozed; the sorted "All" shows none). */
export function nfTabCount(s: NfState, tab: string): number {
  if (s.variant === 'later') return tab === 'later' ? s.items.filter((r) => r.snooze && !r.gone).length : s.items.filter((r) => !r.snooze && !r.gone && r.unread).length;
  if (s.variant === 'sorted') return tab === 'all' ? 0 : nfLive(s).filter((r) => r.unread && sortedPass(tab, r)).length;
  return nfAll(s).filter((r) => r.unread && topicPass(tab, r)).length;
}

/** The header count. */
export function nfUnread(s: NfState): number {
  if (s.variant === 'later') return s.items.filter((r) => !r.snooze && !r.gone && r.unread).length;
  if (s.variant === 'needs') return s.items.filter((r) => !r.gone && r.unread).length + s.stacks.reduce((n, k) => n + k.kids.filter((x) => x.unread).length, 0);
  return nfAll(s).filter((r) => r.unread).length;
}

export interface NfGroup {
  /** `today`, `yesterday`, `new`, `earlier`, or a snooze key. */
  key: string;
  rows: NfItem[];
}

/** The groups of the open tab, in order. */
export function nfGroups(s: NfState, rows: readonly NfItem[]): NfGroup[] {
  if (s.variant === 'sorted') {
    return [
      { key: 'new', rows: rows.filter((r) => r.unread || s.linger.includes(r.id)) },
      { key: 'earlier', rows: rows.filter((r) => !r.unread && !s.linger.includes(r.id)) },
    ];
  }
  if (s.variant === 'later' && s.tab === 'later') {
    return (['later', 'tomorrow', 'week'] as const).map((k) => ({ key: k, rows: rows.filter((r) => r.snooze === k) }));
  }
  const day = (r: NfItem) => (nfSameDay(r.at, s.now) ? 'today' : 'yesterday');
  return (['today', 'yesterday'] as const).map((k) => ({ key: k, rows: rows.filter((r) => day(r) === k).sort((a, b) => b.at.getTime() - a.at.getTime()) }));
}

export interface NfOptions {
  variant: NfVariant;
  /** What "now" is. Default: the real clock. */
  now?: Date | undefined;
  stacks?: readonly NfStack[] | undefined;
  /** What the Simulate button adds, one after another (live). */
  incoming?: readonly Omit<NfItem, 'id' | 'at' | 'unread'>[] | undefined;
  /** Scheduled snooze times for the clock skip: `later` is due at this hour (default 18). */
  laterHour?: number | undefined;
  /** The row that starts open (the open-in-place look). */
  openId?: string | undefined;
  /** Told about what the person did: `open`, `read`, `unread`, `archive`, `snooze`, `unsnooze`, `markAll`, `react`, `follow`, `join`, `reply`, `handle`. */
  onEvent?: ((type: NfEventType, id: string | null, value?: string) => void) | undefined;
}

export type NfEventType = 'open' | 'read' | 'unread' | 'archive' | 'snooze' | 'unsnooze' | 'markAll' | 'react' | 'follow' | 'join' | 'reply' | 'handle';

const clone = (r: NfItem): NfItem => ({ ...r, reactions: r.reactions?.map((x) => ({ ...x })) });

export class NotificationsStore extends TaStore<NfState> {
  private timers = new Set<ReturnType<typeof setTimeout>>();
  private undoFn: (() => void) | null = null;
  private incoming: readonly Omit<NfItem, 'id' | 'at' | 'unread'>[];
  private seq = 0;
  private uid = 0;
  private laterHour: number;
  private onEvent: NfOptions['onEvent'];

  constructor(items: readonly NfItem[], opts: NfOptions) {
    const tabs = NF_TABS[opts.variant];
    super({
      variant: opts.variant,
      items: items.map(clone),
      pending: [],
      stacks: (opts.stacks ?? []).map((k) => ({ ...k, kids: k.kids.map(clone) })),
      openStacks: [],
      tab: tabs[0] ?? 'all',
      selected: null,
      openId: opts.openId ?? null,
      leaving: [],
      linger: [],
      fresh: [],
      handled: [],
      now: opts.now ?? new Date(),
      toast: null,
      say: { id: 0, kind: '', arg: '' },
      ring: 0,
    });
    this.incoming = opts.incoming ?? [];
    this.laterHour = opts.laterHour ?? 18;
    this.onEvent = opts.onEvent;
  }

  dispose = () => {
    this.timers.forEach(clearTimeout);
    this.timers.clear();
  };

  private later(fn: () => void, ms: number) {
    const t = setTimeout(() => {
      this.timers.delete(t);
      fn();
    }, taReducedMotion() ? 0 : ms);
    this.timers.add(t);
  }

  private announce(kind: string, arg = '') {
    this.set({ say: { id: this.state.say.id + 1, kind, arg } });
  }

  private flash(kind: NfToastKind, arg = '', undo?: () => void) {
    this.undoFn = undo ?? null;
    this.set({ toast: { id: ++this.uid, kind, arg, undo: !!undo } });
  }

  private patch(id: string, p: Partial<NfItem>) {
    const f = (r: NfItem) => (r.id === id ? { ...r, ...p } : r);
    this.set({
      items: this.state.items.map(f),
      pending: this.state.pending.map(f),
      stacks: this.state.stacks.map((k) => ({ ...k, kids: k.kids.map(f) })),
    });
  }

  find(id: string): NfItem | undefined {
    const s = this.state;
    return s.items.find((r) => r.id === id) ?? s.pending.find((r) => r.id === id) ?? s.stacks.flatMap((k) => k.kids).find((r) => r.id === id);
  }

  closeToast = () => {
    this.undoFn = null;
    if (this.state.toast) this.set({ toast: null });
  };

  undo = () => {
    const fn = this.undoFn;
    this.undoFn = null;
    this.set({ toast: null });
    fn?.();
  };

  setTab = (tab: string) => {
    if (tab !== this.state.tab) this.set({ tab });
  };

  /** Opens a row: it takes the brand tint and is read. */
  open = (id: string) => {
    const r = this.find(id);
    if (!r) return;
    this.set({ selected: id });
    this.onEvent?.('open', id);
    if (r.unread) this.setRead(id, true, true);
    this.announce('opened', r.who);
  };

  setRead = (id: string, read: boolean, quiet = false) => {
    const r = this.find(id);
    if (!r || r.unread === !read) return;
    this.patch(id, { unread: !read });
    this.onEvent?.(read ? 'read' : 'unread', id);
    if (!quiet) this.announce(read ? 'markedRead' : 'markedUnread');
    if (this.state.variant === 'sorted' && read) {
      this.set({ linger: [...this.state.linger, id] });
      this.later(() => this.set({ linger: this.state.linger.filter((x) => x !== id) }), LINGER_MS);
    } else if (this.state.linger.includes(id)) {
      this.set({ linger: this.state.linger.filter((x) => x !== id) });
    }
  };

  toggleRead = (id: string) => {
    const r = this.find(id);
    if (r) this.setRead(id, r.unread);
  };

  markAll = () => {
    const was = [...nfAll(this.state), ...this.state.stacks.flatMap((k) => k.kids)].filter((r) => r.unread);
    if (!was.length) return;
    was.forEach((r) => this.patch(r.id, { unread: false }));
    this.onEvent?.('markAll', null);
    this.flash('allRead', '', () => was.forEach((r) => this.patch(r.id, { unread: true })));
    this.announce('allRead');
  };

  /** Collapses a row out of the list, then `commit` removes it. */
  private collapse(id: string, commit: () => void) {
    this.set({ leaving: [...this.state.leaving, id] });
    this.later(() => {
      commit();
      this.set({ leaving: this.state.leaving.filter((x) => x !== id) });
    }, LEAVE_MS);
  }

  archive = (id: string) => {
    const r = this.find(id);
    if (!r) return;
    this.collapse(id, () => {
      this.patch(id, { gone: true });
      this.onEvent?.('archive', id);
      if (this.state.selected === id) this.set({ selected: null });
      if (this.state.openId === id) this.set({ openId: null });
      this.flash('archived', '', () => {
        this.patch(id, { gone: false });
        this.announce('restored');
      });
    });
  };

  snooze = (id: string, key: NfSnoozeKey) => {
    if (!this.find(id)) return;
    this.collapse(id, () => {
      this.patch(id, { snooze: key });
      this.onEvent?.('snooze', id, key);
      this.flash('snoozed', key, () => {
        this.patch(id, { snooze: null });
        this.announce('backInInbox');
      });
    });
  };

  unsnooze = (id: string) => {
    const r = this.find(id);
    if (!r?.snooze) return;
    const was = r.snooze;
    this.collapse(id, () => {
      this.patch(id, { snooze: null });
      this.onEvent?.('unsnooze', id);
      this.flash('unsnoozed', '', () => this.patch(id, { snooze: was }));
    });
  };

  react = (id: string, emoji: string) => {
    const r = this.find(id);
    const x = r?.reactions?.find((y) => y.emoji === emoji);
    if (!r || !x) return;
    const me = !x.me;
    this.patch(id, { reactions: (r.reactions ?? []).map((y) => (y.emoji === emoji ? { ...y, me, n: y.n + (me ? 1 : -1) } : y)) });
    this.onEvent?.('react', id, emoji);
    this.announce(me ? 'reacted' : 'reactionRemoved', emoji);
    this.setRead(id, true, true);
  };

  follow = (id: string) => {
    const r = this.find(id);
    if (!r) return;
    this.patch(id, { following: !r.following });
    this.onEvent?.('follow', id);
    this.announce(r.following ? 'unfollowed' : 'following', r.who);
    this.setRead(id, true, true);
  };

  answerJoin = (id: string, how: 'Accepted' | 'Declined' | null) => {
    const r = this.find(id);
    if (!r) return;
    this.patch(id, { joined: how });
    this.onEvent?.('join', id, how ?? '');
    this.announce(how ? (how === 'Accepted' ? 'joinAccepted' : 'joinDeclined') : 'joinReopened', r.who);
    if (how) this.setRead(id, true, true);
  };

  /** A file or a link was opened. */
  opening = (id: string, arg: string) => {
    this.flash('opening', arg);
    this.setRead(id, true, true);
  };

  /** Opens a row in place (one at a time) or closes it. */
  toggleOpen = (id: string, on?: boolean) => {
    const next = on ?? this.state.openId !== id;
    this.set({ openId: next ? id : null });
    if (next) {
      const r = this.find(id);
      if (r?.unread) this.setRead(id, true, true);
      this.announce('openedPanel');
    } else this.announce('closed');
  };

  reply = (id: string, text: string) => {
    const t = text.trim();
    const r = this.find(id);
    if (!t || !r) return;
    this.patch(id, { replied: t });
    this.onEvent?.('reply', id, t);
    this.set({ openId: null });
    this.flash('replied', r.who);
  };

  /** Simulate a notification: it waits behind the pill (live). */
  arrive = () => {
    const base = this.incoming.length ? this.incoming[this.seq % this.incoming.length] : undefined;
    if (!base) return;
    this.seq += 1;
    const item: NfItem = { ...clone({ ...base, id: `n${this.seq}`, at: this.state.now, unread: true } as NfItem) };
    this.set({ pending: [...this.state.pending, item], ring: this.state.ring + 1 });
    this.announce('arrived', String(this.state.pending.length));
  };

  showNew = () => {
    const { pending } = this.state;
    if (!pending.length) return;
    const fresh = pending.slice().reverse();
    this.set({ items: [...fresh, ...this.state.items], pending: [], fresh: fresh.map((r) => r.id) });
    this.announce('shown', String(fresh.length));
    this.later(() => this.set({ fresh: [] }), 2700);
  };

  /** Moves the clock to the snooze time: what was due comes back to the top of the inbox (later). */
  skipClock = () => {
    const due = this.state.items.filter((r) => r.snooze === 'later' && !r.gone);
    const at = new Date(this.state.now);
    at.setHours(this.laterHour, 0, 0, 0);
    if (!due.length) {
      this.flash('none', String(this.state.now.getTime() >= at.getTime() ? 1 : 0));
      this.set({ now: at });
      return;
    }
    const ids = due.map((r) => r.id);
    const back = this.state.items.map((r) => (ids.includes(r.id) ? { ...r, snooze: null, back: true, unread: true, at } : r));
    this.set({ now: at, items: [...back.filter((r) => ids.includes(r.id)), ...back.filter((r) => !ids.includes(r.id))], fresh: ids });
    this.flash('back', String(ids.length));
    this.later(() => this.set({ fresh: [] }), 2700);
  };

  /** Handles a "Needs you" card: it leaves and its face drops into Handled. */
  handle = (id: string, how: NfHow) => {
    const r = this.find(id);
    if (!r) return;
    this.collapse(id, () => {
      this.patch(id, { gone: true, unread: false });
      this.onEvent?.('handle', id, how);
      this.set({ handled: [...this.state.handled, id] });
      this.flash('handled', `${how}:${id}`, () => {
        this.patch(id, { gone: false, unread: true });
        this.set({ handled: this.state.handled.filter((x) => x !== id) });
        this.announce('backUnderNeeds');
      });
    });
  };

  toggleStack = (id: string) => {
    const on = !this.state.openStacks.includes(id);
    this.set({ openStacks: on ? [...this.state.openStacks, id] : this.state.openStacks.filter((x) => x !== id) });
    const k = this.state.stacks.find((x) => x.id === id);
    if (on && k) this.later(() => k.kids.forEach((x) => this.setRead(x.id, true, true)), 500);
    this.announce(on ? 'expanded' : 'collapsed', String(k?.kids.length ?? 0));
  };
}
