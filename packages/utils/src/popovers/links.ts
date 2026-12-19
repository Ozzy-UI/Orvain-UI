/**
 * State and maths of the Links popover blocks (the share sheet, the invite
 * sheet whose link reads as a sentence, and the sheet that hands the link over
 * as a link, a QR code or embed code). Framework-free and markup-free: the
 * views in the React and Vue packages draw it, and the words come from the
 * translator (`popovers.links.*`).
 */

/* ── who can open the link ──────────────────────────────────────────────── */

export type LinkAccess = 'link' | 'org' | 'invited';
export type LinkRole = 'view' | 'edit';
/** The hue of an icon square or an avatar. */
export type LinkTone = 'blue' | 'purple' | 'ink' | 'green' | 'orange';

export const LINK_ACCESS: ReadonlyArray<{ value: LinkAccess; icon: 'globe' | 'userGroup' | 'lock'; tone: LinkTone }> = [
  { value: 'link', icon: 'globe', tone: 'blue' },
  { value: 'org', icon: 'userGroup', tone: 'purple' },
  { value: 'invited', icon: 'lock', tone: 'ink' },
];

export const LINK_ROLES: readonly LinkRole[] = ['view', 'edit'];

/** Where the link can be sent. Names are the brands' own, except Email. */
export const LINK_CHANNELS = ['email', 'whatsapp', 'linkedin', 'x', 'telegram'] as const;
export type LinkChannel = (typeof LINK_CHANNELS)[number];

/** "Maya, Jonas and Rina". */
export function linkJoin(names: readonly string[], and: string): string {
  if (names.length < 2) return names.join('');
  return `${names.slice(0, -1).join(', ')} ${and} ${names[names.length - 1]}`;
}

/** What the link copies: the shown address with its scheme. */
export const linkHref = (url: string) => (/^https?:\/\//.test(url) ? url : `https://${url}`);

/** The embed code of a shared page: the same address under /embed/. */
export function linkEmbedCode(url: string, height = 480): string {
  const src = linkHref(url)
    .replace('/d/', '/embed/')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
  return `<iframe src="${src}" width="100%" height="${height}" style="border:0"></iframe>`;
}

/* ── people and the address box ─────────────────────────────────────────── */

export interface LinkPerson {
  id: string;
  name: string;
  email: string;
  role: 'owner' | LinkRole;
  tone: LinkTone;
  /** The signed-in person. */
  you?: boolean;
}

const TONES: readonly LinkTone[] = ['green', 'ink', 'purple'];

export function linkInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export const linkIsEmail = (value: string) => /^[^\s@,]+@[^\s@,]+\.[a-z]{2,}$/i.test(value);

/** "jonas.lind@northwind.co" becomes "Jonas Lind". */
function linkNameFromEmail(email: string): string {
  return (email.split('@')[0] ?? '').replace(/[._]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

export interface LinkChipsState {
  chips: string[];
  /** The address a commit or a removal just touched, for the announcement. */
  touched: string | null;
}

/** Enter or a comma turns the typed text into a chip. A trailing comma is dropped; nothing typed changes nothing. */
export function linkChipsCommit(chips: readonly string[], draft: string): LinkChipsState {
  const value = draft.trim().replace(/,$/, '').trim();
  if (!value) return { chips: [...chips], touched: null };
  return { chips: [...chips, value], touched: value };
}

/** Backspace in an empty box removes the last chip. */
export function linkChipsPop(chips: readonly string[]): LinkChipsState {
  if (!chips.length) return { chips: [], touched: null };
  return { chips: chips.slice(0, -1), touched: chips[chips.length - 1] ?? null };
}

export function linkChipsRemove(chips: readonly string[], index: number): LinkChipsState {
  if (index < 0 || index >= chips.length) return { chips: [...chips], touched: null };
  return { chips: chips.filter((_, i) => i !== index), touched: chips[index] ?? null };
}

export interface LinkChipsStatus {
  /** At least one address and every one valid. */
  canInvite: boolean;
  /** An address does not look right: it is drawn red and blocks Invite. */
  hasBad: boolean;
}

export function linkChipsStatus(chips: readonly string[]): LinkChipsStatus {
  const hasBad = chips.some((c) => !linkIsEmail(c));
  return { canInvite: chips.length > 0 && !hasBad, hasBad };
}

/** What a key does in the address box: make a chip, send the invite or take the last chip back. */
export function linkAddressKey(key: string, draft: string, chips: readonly string[], canInvite: boolean): 'commit' | 'invite' | 'pop' | null {
  if (key === 'Enter' || key === ',') {
    if (draft.trim()) return 'commit';
    return key === 'Enter' && canInvite ? 'invite' : null;
  }
  if (key === 'Backspace' && !draft && chips.length) return 'pop';
  return null;
}

/** The invited addresses join the list, can edit; `firstNew` is the index of the first of them. */
export function linkInvite(people: readonly LinkPerson[], emails: readonly string[], role: LinkRole = 'edit'): { people: LinkPerson[]; firstNew: number } {
  const next = [...people];
  const firstNew = next.length;
  emails
    .filter(linkIsEmail)
    .forEach((email) => {
      next.push({ id: `p-${next.length}-${email}`, name: linkNameFromEmail(email), email, role, tone: TONES[next.length % TONES.length] as LinkTone });
    });
  return { people: next, firstNew };
}

export function linkSetRole(people: readonly LinkPerson[], id: string, role: LinkRole): LinkPerson[] {
  return people.map((p) => (p.id === id && p.role !== 'owner' ? { ...p, role } : p));
}

/* ── the three tabs ─────────────────────────────────────────────────────── */

export const LINK_TABS = ['link', 'qr', 'embed'] as const;
export type LinkTab = (typeof LINK_TABS)[number];

/** APG tabs: Left and Right wrap, Home and End jump. Returns the index to select, or null for any other key. */
export function linkTabKey(key: string, index: number, count: number = LINK_TABS.length): number | null {
  if (key === 'ArrowRight') return (index + 1) % count;
  if (key === 'ArrowLeft') return (index + count - 1) % count;
  if (key === 'Home') return 0;
  if (key === 'End') return count - 1;
  return null;
}

/* ── demo content ───────────────────────────────────────────────────────── */

export interface LinkDemo {
  name: string;
  url: string;
  org: string;
  edited: string;
  people: LinkPerson[];
}

/** The document the Links blocks share; `long` swaps in long names to see how the layout copes. */
export function linkDemo(long = false): LinkDemo {
  return {
    name: long ? 'Q3 roadmap: Northwind logistics platform migration and vendor consolidation' : 'Q3 roadmap',
    url: long ? 'orvain.app/d/q3-roadmap-northwind-logistics-platform-migration' : 'orvain.app/d/q3-roadmap',
    org: long ? 'Northwind Logistics International' : 'Northwind',
    edited: 'Edited 2 min ago by Maya',
    people: [
      { id: 'maya', name: long ? 'Maximiliana Alvarez-Fitzgerald' : 'Maya Alvarez', email: 'maya@northwind.co', role: 'owner', tone: 'blue', you: true },
      { id: 'jonas', name: 'Jonas Lind', email: 'jonas@northwind.co', role: 'edit', tone: 'purple' },
      { id: 'rina', name: 'Rina Kato', email: 'rina@northwind.co', role: 'view', tone: 'orange' },
    ],
  };
}
