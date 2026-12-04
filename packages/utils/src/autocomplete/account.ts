/**
 * Framework-free model for the account search blocks: where the typed run sits in a name
 * (a word start first), how accounts and people rank, how the field finishes a name inline,
 * how the highlighted row moves and the initials of a tile. It draws nothing; React and Vue
 * render from it.
 */
import type { ComboRun } from '../combobox';

export type AccountSearchTone = 'blue' | 'violet' | 'green' | 'orange' | 'teal' | 'gray';
export type AccountSearchStatus = 'customer' | 'trial' | 'churned';

export interface AccountRecord {
  id: string;
  name: string;
  industry: string;
  city: string;
  /** How many people the account has. */
  contacts: number;
  /** Annual recurring revenue, in whole dollars. */
  arr: number;
  deals: number;
  status: AccountSearchStatus;
  /** The tint of the monogram tile. */
  tone: AccountSearchTone;
  /** The name of the person who owns the account. */
  owner: string;
  /** The owner's photo, when there is one (the preview pane draws it). */
  ownerAvatar?: string;
  /** The last thing that happened ("Call with Ana Ruiz · 2 days ago"). */
  last: string;
}

export interface PersonRecord {
  id: string;
  name: string;
  role: string;
  /** The id of the account the person works for. */
  company: string;
  email: string;
  /** Where and when it is for them ("Toronto · 09:42"). */
  local: string;
  avatar?: string;
}

export interface AccountHit<T> {
  item: T;
  /** 0 a name that starts with the text, 1 a word start, 2 inside a word, 3 and up only the second line matched. Lower reads first. */
  rank: number;
  /** True when the name did not match and the second line (industry and city, role and company) did. */
  inMeta: boolean;
}

export type AccountTopHit = { kind: 'account'; hit: AccountHit<AccountRecord> } | { kind: 'person'; hit: AccountHit<PersonRecord> };

const BREAK = /[\s,.\-–(]/;

/** Where the typed run starts in `text`: 0 when it starts the text, else the first word start, else the first occurrence, else -1. */
export function accountFind(text: string, query: string): number {
  const q = query.trim().toLowerCase();
  if (!q) return -1;
  const t = text.toLowerCase();
  if (t.startsWith(q)) return 0;
  for (let i = 1; i < t.length; i++) if (BREAK.test(t[i - 1] as string) && t.startsWith(q, i)) return i;
  return t.indexOf(q);
}

/** 0 a name that starts with the text, 1 a word start, 2 inside a word, -1 no match. */
export function accountRank(text: string, query: string): number {
  const i = accountFind(text, query);
  if (i < 0) return -1;
  if (i === 0) return 0;
  return BREAK.test(text[i - 1] as string) ? 1 : 2;
}

/** Splits `text` into runs and marks the typed run: a word start is preferred over an earlier occurrence inside a word. */
export function accountRuns(text: string, query: string): ComboRun[] {
  const q = query.trim();
  const at = accountFind(text, q);
  if (at < 0) return [{ text, hit: false }];
  const runs: ComboRun[] = [];
  if (at > 0) runs.push({ text: text.slice(0, at), hit: false });
  runs.push({ text: text.slice(at, at + q.length), hit: true });
  if (at + q.length < text.length) runs.push({ text: text.slice(at + q.length), hit: false });
  return runs;
}

/** Accounts and people that match, each list best match first (ties keep their order). A hit on the second line ranks after every hit on a name. */
export function accountSearch(accounts: readonly AccountRecord[], people: readonly PersonRecord[], query: string): { accounts: AccountHit<AccountRecord>[]; people: AccountHit<PersonRecord>[] } {
  const q = query.trim();
  const company = new Map(accounts.map((a) => [a.id, a.name]));
  const acc: AccountHit<AccountRecord>[] = [];
  const ppl: AccountHit<PersonRecord>[] = [];
  if (q) {
    for (const a of accounts) {
      const r = accountRank(a.name, q);
      const r2 = r < 0 ? accountRank(`${a.industry} ${a.city}`, q) : -1;
      if (r >= 0 || r2 >= 0) acc.push({ item: a, rank: r >= 0 ? r : 3 + r2, inMeta: r < 0 });
    }
    for (const p of people) {
      const r = accountRank(p.name, q);
      const r2 = r < 0 ? accountRank(`${p.role} ${company.get(p.company) ?? ''}`, q) : -1;
      if (r >= 0 || r2 >= 0) ppl.push({ item: p, rank: r >= 0 ? r : 3 + r2, inMeta: r < 0 });
    }
    acc.sort((x, y) => x.rank - y.rank);
    ppl.sort((x, y) => x.rank - y.rank);
  }
  return { accounts: acc, people: ppl };
}

/** Accounts and people in one list, best match first: what the "Top hits" list shows. */
export function accountTopHits(accounts: readonly AccountRecord[], people: readonly PersonRecord[], query: string): AccountTopHit[] {
  const r = accountSearch(accounts, people, query);
  const all: AccountTopHit[] = [...r.accounts.map((hit) => ({ kind: 'account' as const, hit })), ...r.people.map((hit) => ({ kind: 'person' as const, hit }))];
  return all.sort((x, y) => x.hit.rank - y.hit.rank);
}

/**
 * What the field says once the top hit finishes the typed text: the typed letters as they were
 * written, then the rest of the name. `null` when the name does not start with the text, or has
 * nothing more to add.
 */
export function accountCompletion(typed: string, name: string | null | undefined): string | null {
  if (!typed.trim() || !name) return null;
  if (name.length <= typed.length || !name.toLowerCase().startsWith(typed.toLowerCase())) return null;
  return typed + name.slice(typed.length);
}

/** Moves the highlighted row one step and wraps at the ends; from "none" a step down lands on the first row and a step up on the last. */
export function accountMove(count: number, current: number, dir: 1 | -1): number {
  if (count <= 0) return -1;
  if (current < 0) return dir > 0 ? 0 : count - 1;
  return (current + dir + count) % count;
}

const SKIP = /^(and|of|the|co\.?)$/i;

/** Up to two capital letters of a name for its tile ("Northwind Logistics" gives "NL"); a bracketed note is ignored. */
export function accountInitials(name: string): string {
  return name
    .replace(/\(.*?\)/g, '')
    .split(/\s+/)
    .filter((w) => /^[A-Za-z]/.test(w) && !SKIP.test(w))
    .slice(0, 2)
    .map((w) => (w[0] as string).toUpperCase())
    .join('');
}

export type AccountRowKind = 'account' | 'person' | 'recent' | 'create';

/** One row of the list, before it is drawn. */
export interface AccountRow {
  /** Unique in the list; the row's DOM key. */
  key: string;
  kind: AccountRowKind;
  /** The record's id ("create" for the way on, the text for a recent search). */
  id: string;
  /** What the field says once the row is picked. */
  text: string;
  account?: AccountRecord;
  person?: PersonRecord;
  /** The name did not match; the second line did. */
  inMeta?: boolean;
  /** The first row of a "Top hits" list. */
  top?: boolean;
}

export type AccountSectionId = 'recent' | 'idle' | 'accounts' | 'people' | 'hits';

export interface AccountSection {
  id: AccountSectionId;
  /** How many matched in all, when only the best are listed. */
  n?: number;
  rows: AccountRow[];
}

export interface AccountListInput {
  accounts: readonly AccountRecord[];
  people: readonly PersonRecord[];
  query: string;
  /** `groups` lists Accounts and People apart; `hits` lists them together, best match first. */
  layout: 'groups' | 'hits';
  /** Recent searches, newest first; shown while the field is empty. */
  recent: readonly string[];
  /** Ids of the accounts shown under the recent searches while the field is empty. */
  idle: readonly string[];
}

export interface AccountList {
  sections: AccountSection[];
  /** The way on when nothing matched: create an account with the typed text. */
  create: AccountRow | null;
  /** Every pickable row in the order they are drawn, the way on last. */
  rows: AccountRow[];
  /** Text was typed and nothing matched. */
  empty: boolean;
}

const accountRow = (hit: AccountHit<AccountRecord>, top?: boolean): AccountRow => ({ key: `account:${hit.item.id}`, kind: 'account', id: hit.item.id, text: hit.item.name, account: hit.item, inMeta: hit.inMeta, ...(top ? { top } : {}) });
const personRow = (hit: AccountHit<PersonRecord>, top?: boolean): AccountRow => ({ key: `person:${hit.item.id}`, kind: 'person', id: hit.item.id, text: hit.item.name, person: hit.item, inMeta: hit.inMeta, ...(top ? { top } : {}) });

/** What the list shows for the typed text: the sections, the way on and the rows in order. Draws nothing. */
export function accountList({ accounts, people, query, layout, recent, idle }: AccountListInput): AccountList {
  const q = query.trim();
  const sections: AccountSection[] = [];
  let create: AccountRow | null = null;
  let empty = false;
  if (!q) {
    if (recent.length) sections.push({ id: 'recent', rows: recent.map((text) => ({ key: `recent:${text}`, kind: 'recent', id: text, text })) });
    const known = idle.map((id) => accounts.find((a) => a.id === id)).filter((a): a is AccountRecord => !!a);
    if (known.length) sections.push({ id: 'idle', rows: known.map((a) => accountRow({ item: a, rank: 0, inMeta: false })) });
  } else if (layout === 'hits') {
    const all = accountTopHits(accounts, people, q);
    if (all.length) sections.push({ id: 'hits', n: all.length, rows: all.slice(0, 6).map((h, i) => (h.kind === 'account' ? accountRow(h.hit, i === 0) : personRow(h.hit, i === 0))) });
    else empty = true;
  } else {
    const r = accountSearch(accounts, people, q);
    if (r.accounts.length) sections.push({ id: 'accounts', n: r.accounts.length, rows: r.accounts.slice(0, 5).map((h) => accountRow(h)) });
    if (r.people.length) sections.push({ id: 'people', n: r.people.length, rows: r.people.slice(0, 4).map((h) => personRow(h)) });
    if (!sections.length) empty = true;
  }
  if (empty) create = { key: 'create', kind: 'create', id: 'create', text: q };
  const rows = sections.flatMap((s) => s.rows);
  if (create) rows.push(create);
  return { sections, create, rows, empty };
}
