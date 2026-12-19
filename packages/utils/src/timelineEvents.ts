/**
 * Timeline events: the shared model of the four activity-event blocks on the
 * Timeline page (Date and mention, File and call, Task and reaction,
 * Attachment events). React and Vue render the same events from it.
 *
 * An event is one sentence (or a heading) on a rail, with an optional quote,
 * attachment card, peeks behind its chips and a reply. Automated events fold
 * into one "N automated updates" row that sits where the first of them sits.
 *
 * `I` is the icon type (`IconSource` in the packages; utils does not depend
 * on @orvain/icons).
 */

/** Node colour = what kind of event it is. */
export type TimelineEventTone =
  /** People talking to you: mention, task, comment, reply. */
  | 'blue'
  /** Files. */
  | 'violet'
  /** Calls and meetings. */
  | 'yellow'
  /** Done and automated. */
  | 'green'
  /** Dates and anything else. */
  | 'grey';

/** The node state an event's tone stands for: colour is kept for a real state,
 *  so only the done / automated kind (`green`) draws as `success`; every other
 *  kind is the neutral `default` node. React and Vue both read it from here. */
export function timelineEventNodeState(tone: TimelineEventTone): 'success' | 'default' {
  return tone === 'green' ? 'success' : 'default';
}

/** Someone who appears in events: an actor, a mention, the person a reply goes to. */
export interface TimelineEventPerson {
  id: string;
  /** Full name, as the sentence shows it ("Morgan Philips"). */
  name: string;
  /** First name for the reply field ("Reply to Morgan…"). Defaults to the first word of `name`. */
  firstName?: string;
  /** Photo or memoji URL. */
  avatarSrc?: string;
  /** A built-in persona (`ethanCole`, `morganPhilips`…) for the avatar art. */
  persona?: string;
  /** Initials when there is no picture. */
  initials?: string;
  /** Presence dot. */
  online?: boolean;
  /** Verified seal on the avatar. */
  verified?: boolean;
}

/** What a chip opens in place: the thread, task or comment it points at. */
export interface TimelineEventPeek {
  title: string;
  text?: string;
  /** Small print under it ("14 replies · last 7:12 PM"). */
  meta?: string;
}

/** One run of an event sentence. A bare string is secondary text. */
export type TimelineEventPart<I = unknown> =
  | string
  /** Text; `strong` draws it in primary ("New file uploaded:"). */
  | { text: string; strong?: boolean }
  /** A person with their avatar; `possessive` adds "’s". */
  | { person: string; possessive?: boolean }
  /** A mention of the reader ("@You"), the one brand accent. */
  | { you: string }
  /** A person mentioned inside a quote: a soft chip with their face. */
  | { mention: string }
  /** A raised chip that opens a peek. */
  | { chip: string; label: string; icon?: I; peek?: TimelineEventPeek }
  /** A file by name; the mark follows its extension. */
  | { file: string }
  /** An emoji, kept as text, with a spoken name. */
  | { emoji: string; label: string };

/** A file in an event's attachment card. */
export interface TimelineEventAttachment {
  id: string;
  name: string;
  /** "1.2 MB". */
  size?: string;
  /** The Reviewed checkbox. */
  reviewed?: boolean;
}

export interface TimelineEvent<I = unknown> {
  id: string;
  /** When it happened, as an ISO date-time ("2026-11-06T19:12"). */
  at: string;
  tone: TimelineEventTone;
  /** The node glyph. */
  icon: I;
  /** The sentence. Use it or `heading`. */
  sentence?: TimelineEventPart<I>[];
  /** A heading in place of a sentence (Attachment events). */
  heading?: string;
  /** A line under the heading; `file` puts that file's mark before it. */
  note?: { text: string; file?: string };
  /** A quote under the sentence, with a full-height bar. */
  quote?: TimelineEventPart<I>[];
  /** The attachment card. */
  attachments?: TimelineEventAttachment[];
  /** An automated update: it joins the fold. `summary` is its word in the fold
   *  row ("Backup"), `detail` its line inside the fold. */
  automated?: { summary: string; detail?: TimelineEventPart<I>[] };
  /** A person id: shows a Reply action addressed to them. */
  replyTo?: string;
  /** What screen readers and the live region say for it. Derived from the
   *  sentence when left out. */
  label?: string;
}

/** A row of the feed: one event, or the fold that holds the automated ones. */
export type TimelineEventRow<I = unknown> =
  | { type: 'event'; event: TimelineEvent<I> }
  | { type: 'fold'; id: string; events: TimelineEvent<I>[] };

/** The file-type mark for a name, from its extension (`undefined` when there is
 *  no mark for it, so a PDF mark only ever sits next to a PDF). */
export type TimelineFileKind =
  | 'PDF'
  | 'SVG'
  | 'JPG'
  | 'AI'
  | 'PSD'
  | 'DOC'
  | 'XLS'
  | 'PPT'
  | 'ZIP'
  | 'TXT'
  | 'AVI'
  | 'MP3'
  | 'GIF'
  | 'MKV';

const FILE_KINDS: Record<string, TimelineFileKind> = {
  pdf: 'PDF',
  svg: 'SVG',
  jpg: 'JPG',
  jpeg: 'JPG',
  png: 'JPG',
  webp: 'JPG',
  ai: 'AI',
  psd: 'PSD',
  doc: 'DOC',
  docx: 'DOC',
  xls: 'XLS',
  xlsx: 'XLS',
  csv: 'XLS',
  ppt: 'PPT',
  pptx: 'PPT',
  zip: 'ZIP',
  txt: 'TXT',
  md: 'TXT',
  avi: 'AVI',
  mp4: 'AVI',
  mov: 'AVI',
  mp3: 'MP3',
  wav: 'MP3',
  gif: 'GIF',
  mkv: 'MKV',
};

export function timelineFileKind(name: string): TimelineFileKind | undefined {
  const ext = /\.([a-z0-9]+)$/i.exec(name.trim())?.[1]?.toLowerCase();
  return ext ? FILE_KINDS[ext] : undefined;
}

/** Parses an ISO date-time as local time ("2026-11-06T19:12" stays 7:12 PM). */
function timelineEventDate(at: string): Date {
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2})(?::(\d{2}))?)?$/.exec(at.trim());
  if (m) {
    return new Date(+m[1]!, +m[2]! - 1, +m[3]!, +(m[4] ?? 0), +(m[5] ?? 0), +(m[6] ?? 0));
  }
  return new Date(at);
}

/** "7:12 PM" in the locale. */
export function timelineEventTime(at: string, locale = 'en-US'): string {
  return new Intl.DateTimeFormat(locale, { hour: 'numeric', minute: '2-digit' }).format(
    timelineEventDate(at),
  );
}

/** The day header's words: short weekday ("Thu") and the long date ("Thursday, November 6"). */
export function timelineEventDay(
  date: string,
  locale = 'en-US',
): { weekday: string; long: string } {
  const d = timelineEventDate(date);
  return {
    weekday: new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(d).replace(/\.$/, ''),
    long: new Intl.DateTimeFormat(locale, {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
    }).format(d),
  };
}

/** Is `date` the same calendar day as `now`? (For the "Today" chip.) */
export function timelineSameDay(date: string, now: Date): boolean {
  const d = timelineEventDate(date);
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  );
}

/** Orders events by time and folds the automated ones (two or more) into one
 *  row placed where the first of them falls. A single automated event stays a
 *  plain row: a fold that hides one line hides nothing. */
export function timelineEventRows<I>(
  events: TimelineEvent<I>[],
  foldId = 'automated',
): TimelineEventRow<I>[] {
  const sorted = events
    .map((event, index) => ({ event, index, time: timelineEventDate(event.at).getTime() }))
    .sort((a, b) => a.time - b.time || a.index - b.index)
    .map((e) => e.event);
  const automated = sorted.filter((e) => e.automated);
  if (automated.length < 2) return sorted.map((event) => ({ type: 'event', event }));
  const rows: TimelineEventRow<I>[] = [];
  let folded = false;
  for (const event of sorted) {
    if (!event.automated) rows.push({ type: 'event', event });
    else if (!folded) {
      folded = true;
      rows.push({ type: 'fold', id: foldId, events: automated });
    }
  }
  return rows;
}

/** The fold row's summary: "Backup, build, publish" (first word capitalised). */
export function timelineFoldSummary<I>(events: TimelineEvent<I>[]): string {
  const text = events
    .map((e) => e.automated?.summary ?? '')
    .filter(Boolean)
    .join(', ');
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Plain text of a run of parts (labels, the live region). */
function timelinePartsText<I>(
  parts: TimelineEventPart<I>[] | undefined,
  people: TimelineEventPerson[],
): string {
  if (!parts) return '';
  const name = (id: string) => people.find((p) => p.id === id)?.name ?? id;
  return parts
    .map((p) => {
      if (typeof p === 'string') return p;
      if ('text' in p) return p.text;
      if ('person' in p) return name(p.person) + (p.possessive ? '’s' : '');
      if ('you' in p) return p.you;
      if ('mention' in p) return name(p.mention);
      if ('chip' in p) return p.label;
      if ('file' in p) return p.file;
      return p.emoji;
    })
    .join(' ')
    .replace(/\s+/g, ' ')
    .replace(/\s([,.:;!?])/g, '$1')
    .trim();
}

/** What an event says, for its label and the live region. */
export function timelineEventText<I>(
  event: TimelineEvent<I>,
  people: TimelineEventPerson[],
): string {
  if (event.label) return event.label;
  if (event.heading) return event.heading;
  return timelinePartsText(event.sentence, people);
}

/** The person a reply goes to, and the first name the field uses. */
export function timelineFirstName(person: TimelineEventPerson): string {
  return person.firstName ?? person.name.split(/\s+/)[0] ?? person.name;
}

/** Ids in `next` that were not in `prev`: the events that just arrived. */
export function timelineNewEvents<I>(
  prev: TimelineEvent<I>[],
  next: TimelineEvent<I>[],
): TimelineEvent<I>[] {
  const seen = new Set(prev.map((e) => e.id));
  return next.filter((e) => !seen.has(e.id));
}
