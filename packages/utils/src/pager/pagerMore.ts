/**
 * State and maths for the pagination directions beyond the refined six: the
 * scrubber, the page field, hold-to-run, finding a page by name, keeping the
 * row you were reading when the page size changes, and the demo records the
 * blocks show. No markup; the React and Vue views draw it.
 */
import { clampPage, pagerKeyTarget } from './pager';

/** Where the scrubber's knob sits, as a percentage of the track (page 1 at 0, the last page at 100). */
export const scrubPercent = (page: number, total: number): number => (total <= 1 ? 0 : ((page - 1) / (total - 1)) * 100);

/** The page under a point on the track: `ratio` is 0 at the left edge and 1 at the right. */
export function scrubPageAt(ratio: number, total: number): number {
  const r = Math.max(0, Math.min(1, ratio));
  return clampPage(Math.round(r * (total - 1)) + 1, total);
}

/** The slider keys (APG): arrows one page, Page Up and Page Down ten, Home and End. `undefined` leaves the key alone. */
export function scrubKeyTarget(key: string, current: number, total: number): number | undefined {
  if (key === 'ArrowLeft' || key === 'ArrowDown') return clampPage(current - 1, total);
  if (key === 'ArrowRight' || key === 'ArrowUp') return clampPage(current + 1, total);
  if (key === 'PageUp') return clampPage(current + 10, total);
  if (key === 'PageDown') return clampPage(current - 10, total);
  return pagerKeyTarget(key === 'Home' || key === 'End' ? key : '', current, total);
}

/** Ticks mark each page while there are fewer than forty; past that the track is continuous. */
export const scrubShowsTicks = (total: number): boolean => total > 2 && total < 40;

/** How far through the set a page is, as a percentage (the last page is 100). */
export const pageProgress = (page: number, total: number): number => (total <= 0 ? 0 : (clampPage(page, total) / total) * 100);

/** Pause before the next step while a chevron is held: starts at 140 ms and speeds up to 45 ms. `step` counts from 0. */
export const holdDelay = (step: number): number => Math.max(45, 140 - step * 8);

/** How long a chevron is held before it starts to run. */
export const HOLD_START = 400;

export const digitsOnly = (raw: string): string => raw.replace(/[^\d]/g, '');

export type PageInputCheck =
  | { kind: 'empty' }
  | { kind: 'range'; page: number }
  | { kind: 'here'; page: number }
  | { kind: 'ok'; page: number };

/** What a typed page means: nothing yet, outside the set, the page you are on, or a page to go to. */
export function checkPageInput(raw: string, total: number, current: number): PageInputCheck {
  const clean = digitsOnly(raw);
  if (!clean) return { kind: 'empty' };
  const page = Number(clean);
  if (page < 1 || page > total) return { kind: 'range', page };
  if (page === current) return { kind: 'here', page };
  return { kind: 'ok', page };
}

/** Characters the page field makes room for, so it grows with the digits ("1,241" is five). */
export const fieldDigits = (text: string, min = 2): number => Math.max(min, text.length);

/** A page, the records on it and the names at its two ends. */
export interface PageFacts {
  page: number;
  from: number;
  to: number;
  first: string;
  last: string;
}

/** The first and last record on each page and the names that start and end it. `names` has one entry per record, in order. */
export function pageFacts(names: readonly string[], perPage: number, page: number): PageFacts {
  const items = names.length;
  const from = (page - 1) * perPage + 1;
  const to = Math.min(page * perPage, items);
  return { page, from, to, first: names[from - 1] ?? '', last: names[to - 1] ?? '' };
}

/** Pages that match what was typed: a number matches pages that start with it, a name matches the pages whose name range holds it. */
export function findPages(names: readonly string[], perPage: number, total: number, query: string): number[] {
  const q = query.trim();
  if (!q) return Array.from({ length: total }, (_, i) => i + 1);
  if (/^\d[\d,]*$/.test(q)) {
    const n = q.replace(/,/g, '');
    return Array.from({ length: total }, (_, i) => i + 1).filter((p) => String(p).startsWith(n));
  }
  const s = q.toLowerCase();
  const out: number[] = [];
  for (let p = 1; p <= total; p++) {
    const f = pageFacts(names, perPage, p);
    const a = f.first.toLowerCase().slice(0, s.length);
    const b = f.last.toLowerCase().slice(0, s.length);
    if (s >= a && s <= b) out.push(p);
  }
  return out;
}

/** Type-ahead inside a listbox: the index of the option whose text starts with what was typed, or -1. */
export function typeAheadIndex(texts: readonly string[], buffer: string): number {
  const b = buffer.toLowerCase();
  if (!b) return -1;
  const exact = texts.findIndex((t) => t.toLowerCase() === b);
  return exact >= 0 ? exact : texts.findIndex((t) => t.toLowerCase().startsWith(b));
}

/** Keep the row you were reading: the page that holds the first row of the old page once the page size changes. */
export const keepPlacePage = (anchorIndex: number, perPage: number): number => Math.floor(anchorIndex / Math.max(1, perPage)) + 1;

/** How many records a "load more" step adds (the last one may be short). */
export const loadStep = (shown: number, total: number, perStep: number): number => Math.max(0, Math.min(perStep, total - shown));

/* ── demo records, so a block works with nothing passed ── */

const SURNAMES = ['Abbott', 'Achebe', 'Adler', 'Ahmed', 'Baker', 'Banerjee', 'Becker', 'Bianchi', 'Brooks', 'Castillo', 'Chen', 'Costa', 'Dahl', 'Delgado', 'Dubois', 'Ekström', 'Ellis', 'Fischer', 'Fontaine', 'Garcia', 'Gill', 'Grant', 'Haas', 'Hartley', 'Hughes', 'Ibsen', 'Ivers', 'Jansen', 'Jensen', 'Kaur', 'Keller', 'Kowalski', 'Lambert', 'Larsen', 'Lopez', 'Mbeki', 'Moreau', 'Murphy', 'Nakamura', 'Novak', 'Okafor', 'Olsen', 'Park', 'Patel', 'Quinn', 'Rahman', 'Reyes', 'Rossi', 'Sato', 'Schmidt', 'Singh', 'Tanaka', 'Torres', 'Underwood', 'Varga', 'Vogel', 'Walsh', 'Weber', 'Xu', 'Yilmaz', 'Young', 'Zhang', 'Zimmermann'];
const FIRST = ['Grace', 'Theo', 'Amara', 'Lukas', 'Mei', 'Jonas', 'Priya', 'Omar', 'Elena', 'Sam', 'Nora', 'Kenji', 'Lena', 'Diego', 'Freya', 'Tomás'];
const CITIES = ['Lisbon', 'Leeds', 'Oslo', 'Lyon', 'Austin', 'Osaka', 'Accra', 'Porto', 'Ghent', 'Perth'];
const COMPANIES = ['Halden Studio', 'Northwind Supply', 'Blue Fern Cafe', 'Kestrel Labs', 'Atlas Freight', 'Marrow & Pine', 'Quill Print Co.', 'Solace Health', 'Tidewater Rentals', 'Orchard Lane Bakery'];

/** A sorted surname for every record of a set of `items` (A to Z across the whole set). */
export const pagerDemoNames = (items: number): string[] => Array.from({ length: Math.max(0, items) }, (_, i) => SURNAMES[Math.floor((i * SURNAMES.length) / Math.max(1, items))]!);

export interface PagerDemoPerson {
  name: string;
  initials: string;
  city: string;
}

/** A customer for record `index` of `items`. */
export function pagerDemoPerson(index: number, items: number): PagerDemoPerson {
  const sur = SURNAMES[Math.floor((index * SURNAMES.length) / Math.max(1, items))]!;
  const first = FIRST[(index * 7 + 3) % FIRST.length]!;
  return { name: `${first} ${sur}`, initials: (first[0]! + sur[0]!).toUpperCase(), city: CITIES[(index * 3) % CITIES.length]! };
}

export interface PagerDemoInvoice {
  id: string;
  company: string;
  amount: string;
}

/** An invoice for record `index` (0-based). */
export function pagerDemoInvoice(index: number): PagerDemoInvoice {
  const amount = ((index * 7919) % 480000) / 100 + 120;
  return {
    id: `INV-${2041 + index}`,
    company: COMPANIES[index % COMPANIES.length]!,
    amount: `$${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
  };
}
