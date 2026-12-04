/**
 * Demo content and pure helpers of the command menu blocks (Apps, Recent activity,
 * Suggested): the rows, the filters, relative times, and the sentence parser of the
 * "Ask or act" menu. No DOM, no markup; the views draw the rows.
 */
import type { CmAppKey } from './marks';

/** Glyphs the command menu blocks draw (definitions live in the views). */
export type CmGlyphKey =
  | 'search'
  | 'users'
  | 'file'
  | 'note'
  | 'mail'
  | 'right'
  | 'x'
  | 'tick'
  | 'enter'
  | 'bell'
  | 'translate'
  | 'map'
  | 'useradd'
  | 'plus'
  | 'noteadd'
  | 'clock'
  | 'link'
  | 'send'
  | 'star'
  | 'arrowUR'
  | 'layers'
  | 'download'
  | 'chatic'
  | 'call'
  | 'copy'
  | 'user'
  | 'flag'
  | 'fsearch'
  | 'chev';

export type CmFace = 'ava' | 'cara' | 'ethan' | 'noah' | 'ryan' | 'yellena';
/** The file icon types the rows use. */
export type CmFileType = 'doc' | 'fig' | 'xls' | 'pdf' | 'code';
/** The flat icon square tones (the dropdown blocks' squares). */
export type CmTone = 'ink' | 'blue' | 'green' | 'orange' | 'quiet';
export type CmPresence = 'on' | 'away';

/** What a row leads with: an app tile, a face, a file icon or a flat icon square. */
export interface CmLead {
  tile?: CmAppKey;
  face?: CmFace;
  pres?: CmPresence;
  file?: CmFileType;
  sq?: CmGlyphKey;
  tone?: CmTone;
}

/** One row of a command menu. `g` is its group's label. */
export interface CmRow extends CmLead {
  k: string;
  g: string;
  t: string;
  /** The muted line under the title. */
  m?: string;
  type?: string;
  /** The app's name, where the row belongs to one. */
  app?: string;
  /** The app key of the row's own tile. */
  appKey?: CmAppKey;
  /** Minutes since it happened. */
  ago?: number;
  /** How far you read, in percent. */
  read?: number;
  /** What kind of thing a Suggested row is (picks its actions). */
  kind?: CmKind;
  /** An app of the Scoped menu (it can be searched in). */
  isApp?: boolean;
  /** The row that picks up where you left off. */
  hero?: boolean;
  /** The sentence row of "Ask or act". */
  hit?: boolean;
  top?: boolean;
  /** The sentence of a `hit` row, as parts. */
  say?: CmSay;
  /** What the row's run answers (a `hit` row). */
  done?: string;
  undone?: string;
  /** Connected app (Launcher). */
  on?: boolean;
}

/** One part of an "Ask or act" sentence: a bold word, or a token (person, name, time). */
export type CmSayPart = { b: string } | { tok: string; lead?: CmLead; glyph?: CmGlyphKey };
export type CmSay = CmSayPart[];

export type CmKind = 'doc' | 'cal' | 'new' | 'person' | 'road' | 'invite';

/** A match on any of the strings, case-insensitive; an empty query matches. */
export const cmHit = (q: string, ...xs: (string | undefined)[]): boolean => {
  const s = q.trim().toLowerCase();
  return !s || xs.some((x) => (x ?? '').toLowerCase().includes(s));
};

/** Relative time, tabular: minutes ago in, "2m", "1h", "Yesterday", "3d" out. */
export function cmRel(m: number): string {
  if (m < 1) return 'Just now';
  if (m < 60) return `${m}m`;
  if (m < 1440) return `${Math.round(m / 60)}h`;
  if (m < 2880) return 'Yesterday';
  return `${Math.round(m / 1440)}d`;
}

/** "just now", "5 min ago", "yesterday": the same moment in words. */
export function cmRelLong(m: number): string {
  if (m < 1) return 'just now';
  if (m < 60) return `${m} min ago`;
  if (m < 1440) return `${Math.round(m / 60)} hr ago`;
  if (m < 2880) return 'yesterday';
  return `${Math.round(m / 1440)} days ago`;
}

/** The demo clock: 14:32 today. */
const CM_NOW = 14 * 60 + 32;

/** The clock time `ago` minutes before the demo now. */
export function cmClock(ago: number): string {
  let t = CM_NOW - ago;
  while (t < 0) t += 1440;
  return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
}

/* ── Apps ───────────────────────────────────────────────── */

/** The five apps of the Refined filter row (after "All apps"). */
export const CM_APP_FILTERS: readonly CmAppKey[] = [
  'notion',
  'figma',
  'dropbox',
  'googledrive',
  'gmail',
];

export type CmAppType = 'people' | 'files' | 'pages' | 'messages';

export const CM_APP_TYPES: readonly { k: CmAppType; label: string; glyph: CmGlyphKey }[] = [
  { k: 'people', label: 'People', glyph: 'users' },
  { k: 'files', label: 'Files', glyph: 'file' },
  { k: 'pages', label: 'Pages', glyph: 'note' },
  { k: 'messages', label: 'Messages', glyph: 'mail' },
];

export const CM_APP_ORDER: readonly CmAppType[] = ['people', 'pages', 'files', 'messages'];

/** Every result the Apps menu can find. */
export const CM_APP_ITEMS: readonly Omit<CmRow, 'g'>[] = [
  { k: 'p1', type: 'pages', appKey: 'notion', tile: 'notion', t: 'Q3 product roadmap', m: 'Notion · Product wiki' },
  { k: 'p2', type: 'pages', appKey: 'notion', tile: 'notion', t: 'Onboarding checklist', m: 'Notion · People team' },
  { k: 'p3', type: 'pages', appKey: 'googledrive', tile: 'googledrive', t: 'Launch notes', m: 'Google Drive · Doc' },
  { k: 'f1', type: 'files', appKey: 'figma', tile: 'figma', t: 'Checkout flow', m: 'Figma · Edited 2h ago' },
  { k: 'f2', type: 'files', appKey: 'figma', tile: 'figma', t: 'Icon library', m: 'Figma · Design system' },
  { k: 'f3', type: 'files', appKey: 'dropbox', tile: 'dropbox', t: 'Brand guidelines.pdf', m: 'Dropbox · 4.2 MB' },
  { k: 'f4', type: 'files', appKey: 'googledrive', tile: 'googledrive', t: 'Q3 budget.xlsx', m: 'Google Drive · Spreadsheet' },
  { k: 'u1', type: 'people', face: 'ethan', pres: 'on', t: 'Ethan Cole', m: 'Design · ethan@studio.co' },
  { k: 'u2', type: 'people', face: 'ava', pres: 'away', t: 'Ava Martinez', m: 'Engineering · ava@studio.co' },
  { k: 'u3', type: 'people', face: 'noah', t: 'Noah Reed', m: 'Product · noah@studio.co' },
  { k: 'm1', type: 'messages', appKey: 'gmail', tile: 'gmail', t: 'Ava Martinez: Ship the tokens today?', m: 'Gmail · 10:42' },
  { k: 'm2', type: 'messages', appKey: 'gmail', tile: 'gmail', t: 'Noah Reed: Review moved to 15:00', m: 'Gmail · Yesterday' },
];

/** The apps of the Scoped menu with their muted line. */
export const CM_SCOPED_APPS: readonly { k: CmAppKey; m: string }[] = [
  { k: 'notion', m: 'Docs and wikis · 128 pages' },
  { k: 'figma', m: 'Design files · 46 files' },
  { k: 'linear', m: 'Issues · 12 assigned to you' },
  { k: 'github', m: 'Code · 3 open pull requests' },
  { k: 'googledrive', m: 'Files · 1,284 files' },
  { k: 'gmail', m: 'Mail · 4 unread' },
];

/** What lives inside each app (the Scoped menu's second level). */
export const CM_SCOPED_CONTENT: Partial<Record<CmAppKey, { g: string; rows: Omit<CmRow, 'g'>[] }>> = {
  notion: {
    g: 'Pages',
    rows: [
      { k: 'n1', file: 'doc', t: 'Q3 product roadmap', m: 'Product wiki · Edited 2h ago' },
      { k: 'n2', file: 'doc', t: 'Onboarding checklist', m: 'People team · Edited Monday' },
      { k: 'n3', file: 'doc', t: 'Design review notes', m: 'Design · Edited yesterday' },
      { k: 'n4', file: 'doc', t: 'Hiring plan', m: 'Leadership · Edited 3 days ago' },
    ],
  },
  figma: {
    g: 'Files',
    rows: [
      { k: 'g1', file: 'fig', t: 'Checkout flow', m: 'Edited 2h ago · 18 MB' },
      { k: 'g2', file: 'fig', t: 'Icon library', m: 'Design system · Edited Monday' },
      { k: 'g3', file: 'fig', t: 'Marketing site', m: 'Web · Edited last week' },
    ],
  },
  linear: {
    g: 'Issues',
    rows: [
      { k: 'l1', sq: 'flag', tone: 'quiet', t: 'ORV-142 Focus ring on menu rows', m: 'In progress · Ethan Cole' },
      { k: 'l2', sq: 'flag', tone: 'quiet', t: 'ORV-138 Tokens build on CI', m: 'In review · Ava Martinez' },
      { k: 'l3', sq: 'flag', tone: 'quiet', t: 'ORV-121 Dark mode for charts', m: 'Backlog' },
    ],
  },
  github: {
    g: 'Pull requests',
    rows: [
      { k: 'h1', file: 'code', t: '#982 Command palette keyboard', m: 'orvain/ui · Open' },
      { k: 'h2', file: 'code', t: '#977 Bump tokens to 3.4', m: 'orvain/ui · Merged' },
    ],
  },
  googledrive: {
    g: 'Files',
    rows: [
      { k: 'd1', file: 'xls', t: 'Q3 budget.xlsx', m: 'Spreadsheet · Shared with you' },
      { k: 'd2', file: 'doc', t: 'Launch notes', m: 'Doc · Edited today' },
      { k: 'd3', file: 'pdf', t: 'Contract.pdf', m: 'PDF · 1.1 MB' },
    ],
  },
  gmail: {
    g: 'Messages',
    rows: [
      { k: 'e1', face: 'ava', t: 'Ava Martinez: Ship the tokens today?', m: '10:42' },
      { k: 'e2', face: 'noah', t: 'Noah Reed: Review moved to 15:00', m: 'Yesterday' },
    ],
  },
};

/** The launcher's sixteen apps: eight connected, eight to add. */
export const CM_LAUNCHER_APPS: readonly { k: CmAppKey; on: boolean }[] = [
  { k: 'notion', on: true },
  { k: 'figma', on: true },
  { k: 'linear', on: true },
  { k: 'github', on: true },
  { k: 'googledrive', on: true },
  { k: 'gmail', on: true },
  { k: 'googlecalendar', on: true },
  { k: 'zoom', on: true },
  { k: 'dropbox', on: false },
  { k: 'asana', on: false },
  { k: 'jira', on: false },
  { k: 'miro', on: false },
  { k: 'loom', on: false },
  { k: 'stripe', on: false },
  { k: 'discord', on: false },
  { k: 'hubspot', on: false },
];

/* ── Recent activity ────────────────────────────────────── */

export type CmRecentType = 'all' | 'pages' | 'files' | 'people' | 'messages';
export const CM_RECENT_TYPES: readonly { k: CmRecentType; label: string }[] = [
  { k: 'all', label: 'All' },
  { k: 'pages', label: 'Pages' },
  { k: 'files', label: 'Files' },
  { k: 'people', label: 'People' },
  { k: 'messages', label: 'Messages' },
];

export const CM_RECENT: readonly Omit<CmRow, 'g'>[] = [
  { k: 'r1', type: 'pages', tile: 'notion', t: 'Q3 launch plan', m: 'Notion · Edited by you', ago: 2, app: 'Notion', read: 62 },
  { k: 'r2', type: 'messages', face: 'ava', pres: 'on', t: 'Ava Martinez', m: '“Can we ship the tokens today?”', ago: 14 },
  { k: 'r3', type: 'files', file: 'fig', t: 'Checkout flow.fig', m: 'Figma · Viewed', ago: 52, app: 'Figma' },
  { k: 'r4', type: 'events', tile: 'googlecalendar', t: 'Design review', m: 'Today 15:00–16:00 · Room 4', ago: 95, app: 'Google Calendar' },
  { k: 'r5', type: 'people', face: 'ethan', pres: 'on', t: 'Ethan Cole', m: 'Design · Viewed profile', ago: 180 },
  { k: 'r6', type: 'files', file: 'xls', t: 'Q3 budget.xlsx', m: 'Google Drive · Shared with you', ago: 1500, app: 'Google Drive' },
  { k: 'r7', type: 'pages', file: 'doc', t: 'Onboarding checklist', m: 'Notion · Commented', ago: 3100, app: 'Notion' },
  { k: 'r8', type: 'messages', face: 'noah', t: 'Noah Reed', m: '“Review moved to 15:00”', ago: 4400 },
];

export const CM_TOOLS: readonly Omit<CmRow, 'g'>[] = [
  { k: 't1', sq: 'bell', tone: 'ink', t: 'Remind me', m: 'Get a nudge about this later' },
  { k: 't2', sq: 'translate', tone: 'blue', t: 'Translate', m: 'Translate the selection' },
];

export type CmRange = 'today' | 'week' | 'all';
export const CM_RANGES: readonly { k: CmRange; label: string; max: number }[] = [
  { k: 'today', label: 'Today', max: 840 },
  { k: 'week', label: 'This week', max: 10080 },
  { k: 'all', label: 'All', max: Infinity },
];

/** Who a person row stands for (the preview pane). */
export const CM_PEOPLE_INFO: Record<string, { role: string; time: string }> = {
  ethan: { role: 'Product designer · Design', time: '14:32' },
  ava: { role: 'Engineer · Platform', time: '14:32' },
  noah: { role: 'Product manager', time: '22:32 (Tokyo)' },
};

/* ── Suggested ──────────────────────────────────────────── */

export const CM_SUGGESTED: readonly CmRow[] = [
  { k: 's1', g: 'Suggested', file: 'doc', t: 'Q3 product budget', m: 'Page · Edited 2h ago by Ava', kind: 'doc' },
  { k: 's2', g: 'Suggested', tile: 'googlecalendar', t: 'Team calendar', m: 'This week · 4 events', kind: 'cal' },
  { k: 's3', g: 'Suggested', sq: 'plus', tone: 'ink', t: 'Create a new doc', m: 'Start from a blank page', kind: 'new' },
  { k: 'p1', g: 'People', face: 'ethan', pres: 'on', t: 'Ethan Cole', m: 'ethan@studio.co · Design', kind: 'person' },
  { k: 'p2', g: 'People', face: 'ava', pres: 'away', t: 'Ava Martinez', m: 'ava@studio.co · Engineering', kind: 'person' },
  { k: 'a1', g: 'Actions', sq: 'map', tone: 'green', t: 'Check the roadmap', m: 'See what ships this quarter', kind: 'road' },
  { k: 'a2', g: 'Actions', sq: 'useradd', tone: 'blue', t: 'Invite teammates', m: 'Add people to your workspace', kind: 'invite' },
];

/** The actions a Suggested row unfolds into (Row actions). */
export const CM_ROW_ACTIONS: Record<CmKind, readonly { k: string; label: string; glyph: CmGlyphKey }[]> = {
  doc: [
    { k: 'open', label: 'Open', glyph: 'arrowUR' },
    { k: 'link', label: 'Copy link', glyph: 'link' },
    { k: 'share', label: 'Share', glyph: 'send' },
    { k: 'fav', label: 'Favourite', glyph: 'star' },
  ],
  cal: [
    { k: 'open', label: 'Open', glyph: 'arrowUR' },
    { k: 'event', label: 'New event', glyph: 'plus' },
    { k: 'share', label: 'Share', glyph: 'send' },
  ],
  new: [
    { k: 'blank', label: 'Blank doc', glyph: 'note' },
    { k: 'template', label: 'From a template', glyph: 'layers' },
    { k: 'import', label: 'Import', glyph: 'download' },
  ],
  person: [
    { k: 'message', label: 'Message', glyph: 'chatic' },
    { k: 'call', label: 'Call', glyph: 'call' },
    { k: 'email', label: 'Copy email', glyph: 'copy' },
    { k: 'profile', label: 'Profile', glyph: 'user' },
  ],
  road: [
    { k: 'open', label: 'Open', glyph: 'arrowUR' },
    { k: 'follow', label: 'Follow', glyph: 'bell' },
  ],
  invite: [
    { k: 'link', label: 'Copy invite link', glyph: 'link' },
    { k: 'email', label: 'Invite by email', glyph: 'mail' },
  ],
};

/** The tries of "Ask or act": what the chips type in. */
export const CM_TRIES: readonly [string, string][] = [
  ['invite ', 'ava'],
  ['new doc ', 'Launch notes'],
  ['remind me to ', 'send the deck'],
  ['message ', 'ethan'],
];

/** The people and teams "Ask or act" knows. */
const CM_ASK_PEOPLE: readonly { k: CmFace; t: string; team: string }[] = [
  { k: 'ethan', t: 'Ethan Cole', team: 'Design' },
  { k: 'ava', t: 'Ava Martinez', team: 'Engineering' },
  { k: 'noah', t: 'Noah Reed', team: 'Product' },
  { k: 'cara', t: 'Cara Brook', team: 'Marketing' },
];

const findPerson = (s: string) => {
  const w = s.trim().toLowerCase();
  if (!w) return null;
  return (
    CM_ASK_PEOPLE.find(
      (p) => p.t.toLowerCase().startsWith(w) || p.t.toLowerCase().split(' ').some((x) => x.startsWith(w)),
    ) ?? null
  );
};

/** The sentence row a typed command becomes, or null when it is not one. Strings are the English demo. */
export interface CmParsed {
  k: string;
  sq: CmGlyphKey;
  tone: CmTone;
  say: CmSay;
  t: string;
  done: string;
  undone: string;
}

const face = (p: { k: CmFace; t: string }): CmSayPart => ({ tok: p.t, lead: { face: p.k } });

export function cmParse(q: string): CmParsed | null {
  const s = q.trim();
  let m: RegExpMatchArray | null;
  if ((m = s.match(/^(invite|add)\s+(.+)$/i))) {
    const p = findPerson(m[2]!);
    if (p)
      return {
        k: 'x-inv',
        sq: 'useradd',
        tone: 'blue',
        say: [{ b: 'Invite' }, face(p), { b: 'to' }, { tok: p.team }],
        t: `Invite ${p.t} to ${p.team}`,
        done: `Invited ${p.t} to ${p.team}`,
        undone: 'Invite withdrawn',
      };
  }
  if ((m = s.match(/^(new|create)(\s+(doc|page))?\s+(.+)$/i))) {
    const raw = m[4]!;
    const name = raw.charAt(0).toUpperCase() + raw.slice(1);
    return {
      k: 'x-doc',
      sq: 'noteadd',
      tone: 'ink',
      say: [{ b: 'Create' }, { tok: name, lead: { file: 'doc' } }, { b: 'in' }, { tok: 'Notion', lead: { tile: 'notion' } }],
      t: `Create ${name} in Notion`,
      done: `Created “${name}” in Notion`,
      undone: 'Doc deleted',
    };
  }
  if ((m = s.match(/^remind(\s+me)?(\s+to)?\s+(.+)$/i))) {
    let txt = m[3]!;
    let when = 'Tomorrow, 09:00';
    if (/\btoday\b/i.test(txt)) {
      when = 'Today, 17:00';
      txt = txt.replace(/\s*\btoday\b/i, '');
    }
    if (/\btomorrow\b/i.test(txt)) txt = txt.replace(/\s*\btomorrow\b/i, '');
    return {
      k: 'x-rem',
      sq: 'bell',
      tone: 'orange',
      say: [{ b: 'Remind me to' }, { tok: txt }, { tok: when, glyph: 'clock' }],
      t: `Remind me to ${txt}, ${when}`,
      done: `Reminder set: ${txt}, ${when}`,
      undone: 'Reminder removed',
    };
  }
  if ((m = s.match(/^(message|msg|dm|call)\s+(.+)$/i))) {
    const p = findPerson(m[2]!);
    const call = /^call$/i.test(m[1]!);
    if (p)
      return {
        k: 'x-msg',
        sq: call ? 'call' : 'chatic',
        tone: 'green',
        say: [{ b: call ? 'Call' : 'Message' }, face(p)],
        t: `${call ? 'Call' : 'Message'} ${p.t}`,
        done: call ? `Calling ${p.t}…` : `Opened your chat with ${p.t}`,
        undone: call ? 'Call cancelled' : 'Back where you were',
      };
  }
  return null;
}

/** The demo app the palettes open over (the title and the line under it). */
export const CM_APP_FRAME = { title: 'Checkout redesign', subtitle: 'Orvain · Design team' } as const;

/** The demo facts of the Preview pane. */
export const CM_PREVIEW_FACTS = {
  owner: 'Ava Martinez',
  where: 'Room 4 · Zoom',
  when: 'Today 15:00–16:00',
} as const;
