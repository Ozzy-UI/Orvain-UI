import { describe, expect, it } from 'vitest';
import { placeCompletion, placeFindAt, placeList, placeLocalTime, placeMapPan, placeMapPoint, placeMapShapes, placeMatchRuns, placeRank, placeSearch, placeUtc, type PlaceOption } from './places';

const p = (id: string, city: string, region: string, country: string, lat: number, lng: number, tz: number): PlaceOption => ({ id, city, region, country, lat, lng, tz });
const places = [
  p('chl', 'Charlotte', 'North Carolina', 'United States', 35.23, -80.84, -5),
  p('cht', 'Charlottetown', 'Prince Edward Island', 'Canada', 46.24, -63.13, -4),
  p('gue', 'Guelph', 'Ontario', 'Canada', 43.55, -80.25, -5),
  p('tor', 'Toronto', 'Ontario', 'Canada', 43.65, -79.38, -5),
  p('pdo', 'Portland', 'Oregon', 'United States', 45.52, -122.68, -8),
];

describe('place search', () => {
  it('ranks a start above a word start above the middle', () => {
    expect(placeRank('Charlotte', 'cha')).toBe(0);
    expect(placeRank('Saint-Charles', 'cha')).toBe(1);
    expect(placeRank('Rancho', 'cho')).toBe(2);
    expect(placeRank('Guelph', 'x')).toBe(-1);
    expect(placeFindAt('Prince Edward Island', 'ed')).toBe(7);
  });

  it('marks the typed run', () => {
    expect(placeMatchRuns('Charlotte', 'Cha')).toEqual([{ text: 'Cha', hit: true }, { text: 'rlotte', hit: false }]);
    expect(placeMatchRuns('Ontario, Canada', 'can')).toEqual([{ text: 'Ontario, ', hit: false }, { text: 'Can', hit: true }, { text: 'ada', hit: false }]);
    expect(placeMatchRuns('Guelph', '')).toEqual([{ text: 'Guelph', hit: false }]);
  });

  it('lists cities before regions and says where the match is', () => {
    const hits = placeSearch(places, 'on');
    expect(hits.map((h) => h.place.id)).toEqual(['tor', 'gue', 'pdo']);
    expect(hits.map((h) => h.inMeta)).toEqual([false, true, true]);
    expect(placeSearch(places, 'cha').map((h) => h.place.id)).toEqual(['chl', 'cht']);
    expect(placeSearch(places, '  ')).toEqual([]);
  });

  it('completes to the city the typed text starts', () => {
    expect(placeCompletion(places, 'Gu')).toBe('Guelph');
    expect(placeCompletion(places, 'ont')).toBeNull();
    expect(placeCompletion(places, 'zz')).toBeNull();
  });
});

describe('place list', () => {
  it('offers the current location and recent places before anything is typed', () => {
    const l = placeList(places, '', { recent: ['tor', 'gone'], here: true });
    expect(l.sections.map((s) => s.key)).toEqual(['here', 'recent']);
    expect(l.rows.map((r) => r.id)).toEqual(['here', 'tor']);
    expect(l.empty).toBe(false);
    expect(placeList(places, '', { recent: [] }).rows).toEqual([]);
  });

  it('lists matches with their count, capped at the limit', () => {
    const l = placeList(places, 'o', { recent: [], limit: 2 });
    expect(l.sections).toHaveLength(1);
    expect(l.sections[0]?.count).toBe(5);
    expect(l.rows).toHaveLength(2);
  });

  it('offers the typed text as a custom place when nothing matches', () => {
    const l = placeList(places, 'Atlantis', { recent: [] });
    expect(l.empty).toBe(true);
    expect(l.sections).toEqual([]);
    expect(l.rows).toEqual([{ kind: 'custom', id: 'custom', text: 'Atlantis' }]);
  });
});

describe('place time and map', () => {
  it('reads the clock in a zone', () => {
    const noon = Date.UTC(2026, 0, 1, 12, 5);
    expect(placeLocalTime(-5, noon)).toBe('07:05');
    expect(placeLocalTime(1, noon)).toBe('13:05');
    expect(placeUtc(-5)).toBe('UTC−5');
    expect(placeUtc(2)).toBe('UTC+2');
  });

  it('projects a place into the frame and pans the view to keep it inside', () => {
    const west = placeMapPoint(-128, 54);
    expect(west).toEqual({ x: 0, y: 0 });
    const east = placeMapPoint(-58, 26);
    expect(east.x).toBeCloseTo(400);
    expect(east.y).toBeCloseTo(150);
    expect(placeMapPan(west)).toEqual({ x: 0, y: 0 });
    const far = placeMapPan(east);
    expect(far.x).toBeCloseTo(400 - 190);
    expect(far.y).toBeCloseTo(150 - 71.25);
  });

  it('draws shapes once', () => {
    const s = placeMapShapes();
    expect(s.seas.length).toBeGreaterThan(0);
    expect(s.border.startsWith('M')).toBe(true);
    expect(s.labels.map((l) => l.key)).toContain('unitedStates');
    expect(placeMapShapes()).toBe(s);
  });
});
