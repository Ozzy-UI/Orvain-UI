/**
 * Pure helpers of the list blocks (settings list and its search, inbox list
 * and its stacks, getting-started checklists): search
 * highlighting, relative and absolute times, checklist numbers. No DOM.
 */

/* ── search highlighting ────────────────────────────────────────────────── */

/** A run of text, with whether it matched the query. */
export interface HighlightPart {
  text: string;
  match: boolean;
}

/** Splits `text` around the first case-insensitive occurrence of `query`. */
function listHighlightParts(text: string, query: string): HighlightPart[] {
  const q = query.trim().toLowerCase();
  const i = q ? text.toLowerCase().indexOf(q) : -1;
  if (i < 0) return [{ text, match: false }];
  return [
    ...(i > 0 ? [{ text: text.slice(0, i), match: false }] : []),
    { text: text.slice(i, i + q.length), match: true },
    ...(i + q.length < text.length ? [{ text: text.slice(i + q.length), match: false }] : []),
  ];
}

/** A setting the search can find: by title, by line, or by a synonym. */
export interface SettingsSearchEntry {
  id: string;
  title: string;
  description?: string | undefined;
  /** Space-separated synonyms ("dark mode theme light colour"). */
  keywords?: string | undefined;
}

export interface SettingsMatch {
  id: string;
  title: HighlightPart[];
  description: HighlightPart[];
  /** The synonym that matched when neither the title nor the line did. */
  keyword: HighlightPart[] | null;
}

/**
 * The entries that match `query` (all of them for an empty query), in order,
 * with the parts to highlight. A title match highlights the title only; a line
 * match highlights the line; a synonym match shows the synonym after the line.
 */
export function matchSettings(entries: readonly SettingsSearchEntry[], query: string): SettingsMatch[] {
  const q = query.trim().toLowerCase();
  const out: SettingsMatch[] = [];
  for (const e of entries) {
    const description = e.description ?? '';
    const inTitle = e.title.toLowerCase().includes(q);
    const inLine = description.toLowerCase().includes(q);
    const word = !q || inTitle || inLine ? undefined : (e.keywords ?? '').split(/\s+/).find((w) => w && w.includes(q));
    if (q && !inTitle && !inLine && !word) continue;
    out.push({
      id: e.id,
      title: listHighlightParts(e.title, q),
      description: listHighlightParts(description, inTitle ? '' : q),
      keyword: word ? listHighlightParts(word, q) : null,
    });
  }
  return out;
}

/* ── inbox times ────────────────────────────────────────────────────────── */

/** How long ago something happened, in the unit an inbox shows. */
export interface TimeAgo {
  unit: 'minutes' | 'hours' | 'yesterday' | 'days';
  count: number;
}

export function timeAgo(at: Date, now: Date): TimeAgo {
  const minutes = Math.max(0, Math.round((now.getTime() - at.getTime()) / 60000));
  if (minutes < 60) return { unit: 'minutes', count: minutes };
  if (minutes < 1440) return { unit: 'hours', count: Math.floor(minutes / 60) };
  if (minutes < 2880) return { unit: 'yesterday', count: 1 };
  return { unit: 'days', count: Math.floor(minutes / 1440) };
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "Fri, 7 Nov at 9:29 am": the full time a row's relative time stands for. */
export function formatAbsoluteTime(at: Date): string {
  const h = at.getHours();
  const m = String(at.getMinutes()).padStart(2, '0');
  return `${WEEKDAYS[at.getDay()]}, ${at.getDate()} ${MONTHS[at.getMonth()]} at ${h % 12 || 12}:${m} ${h < 12 ? 'am' : 'pm'}`;
}

/* ── checklists ─────────────────────────────────────────────────────────── */

/** Whole percent done. */
export function checklistPercent(done: number, total: number): number {
  return total > 0 ? Math.round((done / total) * 100) : 0;
}

/** Minutes still to do: the sum over the steps that are not done. */
export function checklistMinutesLeft(steps: readonly { id: string; minutes: number }[], done: ReadonlySet<string>): number {
  return steps.reduce((sum, s) => sum + (done.has(s.id) ? 0 : s.minutes), 0);
}

/** The first undone step after `from` (wrapping round to the start), or -1 when all are done. */
export function nextUndoneIndex(steps: readonly { id: string }[], done: ReadonlySet<string>, from: number): number {
  for (let i = from + 1; i < steps.length; i++) if (!done.has((steps[i] as { id: string }).id)) return i;
  return steps.findIndex((s) => !done.has(s.id));
}

export * from './fileIcon';
