/**
 * Framework-free model of the place picker blocks: which places match what was typed (a word start
 * beats a match in the middle, a match in the city beats one in the region), the sections of the
 * list (the current-location row, recent places, the matches or a custom place), the inline
 * completion, a place's local time, and the projection of a place onto the map's frame. It draws
 * nothing; React and Vue render from it.
 */
import type { ComboRun } from './index';
import { PLACE_MAP_BORDER, PLACE_MAP_CONTEXT, PLACE_MAP_LAKES, PLACE_MAP_SEAS, type PlaceLngLat } from './placeMapData';

export interface PlaceOption {
  id: string;
  city: string;
  region: string;
  country: string;
  lat: number;
  lng: number;
  /** Hours from UTC, e.g. -5. */
  tz: number;
}

/** What a pick settles on: a place from the list, or the text the person added as their own. */
export interface PlaceChoice {
  id: string;
  /** "Guelph, Ontario", or the custom text. */
  label: string;
  custom: boolean;
}

export type PlaceRow =
  | { kind: 'place'; id: string; place: PlaceOption; inMeta: boolean }
  | { kind: 'here'; id: 'here' }
  | { kind: 'custom'; id: 'custom'; text: string };

export interface PlaceSection {
  key: 'here' | 'recent' | 'places';
  /** The number of matches, for the "Places" section of a search. */
  count?: number;
  rows: PlaceRow[];
}

export interface PlaceList {
  sections: PlaceSection[];
  /** The way on offered when nothing matches: add what was typed as a custom place. */
  action: Extract<PlaceRow, { kind: 'custom' }> | null;
  /** A search that found nothing. */
  empty: boolean;
  /** Every row in order, the way on last: the rows the arrow keys walk. */
  rows: PlaceRow[];
}

const WORD_START = /[\s,.\-–(]/;

/** Where the typed run sits in a text: a start, else a word start, else anywhere; -1 when it does not. */
export function placeFindAt(text: string, query: string): number {
  if (!query) return -1;
  const t = text.toLowerCase();
  const q = query.toLowerCase();
  if (t.startsWith(q)) return 0;
  const re = new RegExp('(^|[\\s,.\\-–(])' + q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const m = t.match(re);
  if (m && m.index !== undefined) return m.index + (m[1] ?? '').length;
  return t.indexOf(q);
}

/** 0 for a start, 1 for a word start, 2 for the middle, -1 for no match. */
export function placeRank(text: string, query: string): number {
  const at = placeFindAt(text, query);
  if (at < 0) return -1;
  if (at === 0) return 0;
  return WORD_START.test(text[at - 1] ?? ' ') ? 1 : 2;
}

/** A text as runs, the typed run marked: the first at a word start, else the first anywhere. */
export function placeMatchRuns(text: string, query: string): ComboRun[] {
  const q = query.trim();
  const at = placeFindAt(text, q);
  if (!q || at < 0) return [{ text, hit: false }];
  const runs: ComboRun[] = [];
  if (at > 0) runs.push({ text: text.slice(0, at), hit: false });
  runs.push({ text: text.slice(at, at + q.length), hit: true });
  if (at + q.length < text.length) runs.push({ text: text.slice(at + q.length), hit: false });
  return runs;
}

/** "Guelph, Ontario". */
export function placeLabel(p: PlaceOption): string {
  return p.region ? `${p.city}, ${p.region}` : p.city;
}

/** The second line of a row: "Ontario, Canada". */
export function placeMeta(p: PlaceOption): string {
  return `${p.region}, ${p.country}`;
}

export interface PlaceHit {
  place: PlaceOption;
  rank: number;
  /** The match is in the region or country, not the city. */
  inMeta: boolean;
}

/** The places the text matches, best first (a stable order for equal ranks). */
export function placeSearch(places: readonly PlaceOption[], query: string): PlaceHit[] {
  const q = query.trim();
  if (!q) return [];
  const out: PlaceHit[] = [];
  for (const place of places) {
    const r = placeRank(place.city, q);
    const r2 = r < 0 ? placeRank(placeMeta(place), q) : -1;
    if (r >= 0 || r2 >= 0) out.push({ place, rank: r >= 0 ? r : 3 + r2, inMeta: r < 0 });
  }
  return out
    .map((h, i) => ({ h, i }))
    .sort((a, b) => a.h.rank - b.h.rank || a.i - b.i)
    .map((x) => x.h);
}

/** The city the field completes the typed text to, when the best match starts with it. */
export function placeCompletion(places: readonly PlaceOption[], query: string): string | null {
  const q = query.trim();
  const top = placeSearch(places, q)[0];
  return top && placeRank(top.place.city, q) === 0 ? top.place.city : null;
}

export interface PlaceListOptions {
  /** Ids of recently chosen places, newest first. */
  recent: readonly string[];
  /** Offer the "Use current location" row. */
  here?: boolean;
  /** Most matches listed. Default 8. */
  limit?: number;
}

/** The list for what was typed: nothing typed offers the current location and recent places; a text lists matches, or offers to add it. */
export function placeList(places: readonly PlaceOption[], query: string, { recent, here = false, limit = 8 }: PlaceListOptions): PlaceList {
  const q = query.trim();
  const sections: PlaceSection[] = [];
  let action: PlaceList['action'] = null;
  let empty = false;
  if (!q) {
    if (here) sections.push({ key: 'here', rows: [{ kind: 'here', id: 'here' }] });
    const byId = new Map(places.map((p) => [p.id, p]));
    const rows: PlaceRow[] = [];
    for (const id of recent) {
      const place = byId.get(id);
      if (place) rows.push({ kind: 'place', id: place.id, place, inMeta: false });
    }
    if (rows.length) sections.push({ key: 'recent', rows });
  } else {
    const hits = placeSearch(places, q);
    if (hits.length) {
      sections.push({ key: 'places', count: hits.length, rows: hits.slice(0, limit).map((h) => ({ kind: 'place', id: h.place.id, place: h.place, inMeta: h.inMeta })) });
    } else {
      empty = true;
      action = { kind: 'custom', id: 'custom', text: q };
    }
  }
  const rows = sections.flatMap((s) => s.rows);
  if (action) rows.push(action);
  return { sections, action, empty, rows };
}

/** "05:25": the clock in a zone `tz` hours from UTC. */
export function placeLocalTime(tz: number, now: number = Date.now()): string {
  const d = new Date(now + tz * 3600e3);
  return `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`;
}

/** "UTC−5". */
export function placeUtc(tz: number): string {
  return `UTC${tz < 0 ? '−' : '+'}${Math.abs(tz)}`;
}

/* ── the map ── */

/** The frame of the drawn map and how far its view zooms in. */
export const PLACE_MAP = { width: 400, height: 150, zoomWidth: 190, lng0: -128, lng1: -58, lat0: 54, lat1: 26 } as const;

export interface PlaceMapPoint {
  x: number;
  y: number;
}

/** A place on the map's frame. */
export function placeMapPoint(lng: number, lat: number): PlaceMapPoint {
  const { width, height, lng0, lng1, lat0, lat1 } = PLACE_MAP;
  return { x: ((lng - lng0) / (lng1 - lng0)) * width, y: ((lat0 - lat) / (lat0 - lat1)) * height };
}

/** The size of the zoomed view. */
export function placeMapZoom(): { width: number; height: number } {
  return { width: PLACE_MAP.zoomWidth, height: (PLACE_MAP.zoomWidth * PLACE_MAP.height) / PLACE_MAP.width };
}

/** Where the zoomed view's top left sits to put a point just above the middle, kept inside the frame. */
export function placeMapPan(point: PlaceMapPoint): PlaceMapPoint {
  const z = placeMapZoom();
  const clamp = (n: number, max: number) => Math.max(0, Math.min(max, n));
  return { x: clamp(point.x - z.width / 2, PLACE_MAP.width - z.width), y: clamp(point.y - z.height * 0.44, PLACE_MAP.height - z.height) };
}

const round1 = (n: number) => Number(n.toFixed(1));
const pathOf = (pts: readonly PlaceLngLat[], close: boolean) => {
  const d = 'M' + pts.map(([lng, lat]) => {
    const p = placeMapPoint(lng, lat);
    return `${round1(p.x)} ${round1(p.y)}`;
  }).join(' L');
  return close ? d + 'Z' : d;
};

export interface PlaceMapShapes {
  /** Graticule lines, each `[x1, y1, x2, y2]`. */
  grid: [number, number, number, number][];
  seas: string[];
  lakes: string[];
  border: string;
  context: PlaceMapPoint[];
  /** Country names set on the land, by key. */
  labels: { key: 'canada' | 'unitedStates'; x: number; y: number }[];
}

let shapes: PlaceMapShapes | null = null;

/** The map's drawn shapes as SVG path data and points in the frame; built once. */
export function placeMapShapes(): PlaceMapShapes {
  if (shapes) return shapes;
  const { width, height } = PLACE_MAP;
  const grid: PlaceMapShapes['grid'] = [];
  for (let lng = -125; lng <= -60; lng += 5) {
    const x = placeMapPoint(lng, 0).x;
    grid.push([x, 0, x, height]);
  }
  for (let lat = 30; lat <= 52; lat += 4) {
    const y = placeMapPoint(0, lat).y;
    grid.push([0, y, width, y]);
  }
  const label = (key: 'canada' | 'unitedStates', lng: number, lat: number) => {
    const p = placeMapPoint(lng, lat);
    return { key, x: round1(p.x), y: round1(p.y) };
  };
  shapes = {
    grid,
    seas: PLACE_MAP_SEAS.map((l) => pathOf(l, true)),
    lakes: PLACE_MAP_LAKES.map((l) => pathOf(l, true)),
    border: pathOf(PLACE_MAP_BORDER, false),
    context: PLACE_MAP_CONTEXT.map(([lng, lat]) => {
      const p = placeMapPoint(lng, lat);
      return { x: round1(p.x), y: round1(p.y) };
    }),
    labels: [label('canada', -114, 51.6), label('canada', -92, 51.2), label('canada', -75.5, 50.4), label('unitedStates', -114, 41.5), label('unitedStates', -99, 38.5), label('unitedStates', -91, 33.2)],
  };
  return shapes;
}
