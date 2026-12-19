/* ── Activity feed blocks: framework-free helpers ───────────────────────────
   Event sentences, clock ranges, name lists, the reaction model of a message
   row and the library-save toggle of a quoted entry. Both frameworks use these. */

/**
 * One piece of a feed sentence. A plain string is text; the objects pick a style:
 * `b` bold (a person or object), `ch` a channel name, `rn` the new name in a
 * rename, `del` the old name struck through, `arrow` the arrow between them.
 */
export type FeedSeg = string | { b: string } | { ch: string } | { rn: string } | { del: string } | { q: string } | { arrow: true };

/** The sentence as plain text, for labels and announcements. */
export function feedPlain(segs: readonly FeedSeg[]): string {
  return segs
    .map((s) => (typeof s === 'string' ? s : 'b' in s ? s.b : 'ch' in s ? s.ch : 'rn' in s ? s.rn : 'del' in s ? s.del : 'q' in s ? s.q : '→'))
    .join('')
    .replace(/\s+/g, ' ')
    .trim();
}

/** "10:58 AM". */
export function feedClock(at: Date): string {
  const h = at.getHours();
  return `${h % 12 || 12}:${String(at.getMinutes()).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
}

/** "10:36 \u2013 10:55 AM": the span a run of events covers (thin spaces round the dash). */
export function feedRange(dates: readonly Date[]): string {
  if (!dates.length) return '';
  const ts = dates.map((d) => d.getTime());
  const a = new Date(Math.min(...ts));
  const b = new Date(Math.max(...ts));
  const first = feedClock(a);
  const last = feedClock(b);
  const same = first.slice(-2) === last.slice(-2);
  return `${same ? first.slice(0, -3) : first}\u2009\u2013\u2009${last}`;
}

/** "Ava", "Ava and Mia", "Ava, Mia and Tom", "Ava, Mia and 2 others". */
export function feedNames(names: readonly string[], and = 'and', others = 'others'): string {
  if (names.length <= 1) return names[0] ?? '';
  if (names.length === 2) return `${names[0]} ${and} ${names[1]}`;
  if (names.length === 3) return `${names[0]}, ${names[1]} ${and} ${names[2]}`;
  return `${names[0]}, ${names[1]} ${and} ${names.length - 2} ${others}`;
}

/** The people of a run, once each, in order of appearance. */
export function feedPeople<T extends { actor?: string | undefined }>(events: readonly T[]): string[] {
  const out: string[] = [];
  for (const e of events) if (e.actor && !out.includes(e.actor)) out.push(e.actor);
  return out;
}

/** Fills the `{more}` of a stack summary ("Renamed the thread and {more} more"). */
export function feedSummary(template: string, count: number, used = 2): string {
  return template.replace('{more}', String(Math.max(0, count - used)));
}

/* ── reactions on a message ─────────────────────────────────────────────── */

/** A reaction chip: who reacted with one emoji. `me` is you. */
export interface FeedReaction {
  emoji: string;
  who: string[];
}

export const FEED_ME = 'me';

/** Adds or takes back your reaction; an emoji nobody uses any more leaves the list. */
export function toggleReaction(list: readonly FeedReaction[], emoji: string): FeedReaction[] {
  const at = list.findIndex((r) => r.emoji === emoji);
  if (at < 0) return [...list, { emoji, who: [FEED_ME] }];
  const r = list[at] as FeedReaction;
  const mine = r.who.includes(FEED_ME);
  const who = mine ? r.who.filter((w) => w !== FEED_ME) : [...r.who, FEED_ME];
  const next = list.map((x, i) => (i === at ? { ...x, who } : x));
  return who.length ? next : next.filter((_, i) => i !== at);
}

export * from './messages';
export * from './fly';
export * from './rowKeys';
export * from './threads';
export * from './sendSim';
