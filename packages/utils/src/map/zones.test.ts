import { describe, expect, it } from 'vitest';
import { mapZoneGeometry, mapZoneLevelPaths, mapZoneScatter, mapZoneSeats, mapZoneStalls, mapZoneStep, radialZones, seededRandom } from './zones';

const rect = mapZoneGeometry({ kind: 'rect', x: 0, y: 0, width: 112, height: 72 });
const ring = mapZoneGeometry({ kind: 'sector', cx: 0, cy: 0, r0: 100, r1: 200, a0: 0, a1: 90 });
const pie = mapZoneGeometry({ kind: 'sector', cx: 0, cy: 0, r0: 0, r1: 100, a0: 180, a1: 360 });

describe('zone geometry', () => {
  it('insets a rectangle by half the gap on every side, area from the outer box', () => {
    expect(rect.box).toEqual([6, 6, 100, 60]);
    expect(rect.d).toBe('M6,6h100v60h-100Z');
    expect(rect.label).toEqual([56, 36]);
    expect(rect.area).toBe(112 * 72);
    expect(mapZoneGeometry({ kind: 'rect', x: 0, y: 0, width: 20, height: 20, label: [1, 2] }).label).toEqual([1, 2]);
  });

  it('insets a ring sector radially and labels it at its middle', () => {
    expect(ring.sector).toEqual({ cx: 0, cy: 0, R0: 106, R1: 194, a0: 0, a1: 90 });
    expect(ring.area).toBeCloseTo(((200 ** 2 - 100 ** 2) * Math.PI) / 4);
    const [lx, ly] = ring.label;
    expect(lx).toBeCloseTo(ly);
    expect(Math.hypot(lx, ly)).toBeCloseTo(150);
    expect(ring.d).toMatch(/^M[\d.,-]+A194,194 0 0 1 [\d.,-]+L[\d.,-]+A106,106 0 0 0 [\d.,-]+Z$/);
    const wide = mapZoneGeometry({ kind: 'sector', cx: 0, cy: 0, r0: 50, r1: 100, a0: 0, a1: 270 });
    expect(wide.d).toContain('A94,94 0 1 1');
  });

  it('draws a sector from the centre as a capped half disc', () => {
    expect(pie.sector?.R0).toBe(0);
    expect(pie.d.startsWith('M')).toBe(true);
    expect(pie.d).toContain('A94,94 0 0 1');
    expect(pie.label).toEqual([0, -94 * 0.52]);
  });

  it('builds rings of sectors from their edges', () => {
    const z = radialZones(10, 20, [
      [0, 50, [180, 270, 360]],
      [50, 90, [0, 120, 240, 360]],
    ]);
    expect(z.map((r) => r.length)).toEqual([2, 3]);
    expect(z[1]![2]).toEqual({ kind: 'sector', cx: 10, cy: 20, r0: 50, r1: 90, a0: 240, a1: 360 });
    expect(radialZones(0, 0, [[0, 1, [0]]])).toEqual([[]]);
  });
});

describe('zone contents', () => {
  it('lays seats on a grid centred in a rectangle', () => {
    const seats = mapZoneSeats(rect);
    // cols floor(86/12.5)+1 = 7, rows floor(46/14.5)+1 = 4
    expect(seats).toHaveLength(28);
    const xs = seats.map((s) => s[0]);
    expect((Math.min(...xs) + Math.max(...xs)) / 2).toBeCloseTo(56);
  });

  it('lays seats along arcs inside a sector, all within its radii and angles', () => {
    const seats = mapZoneSeats(ring);
    expect(seats.length).toBeGreaterThan(20);
    for (const [x, y] of seats) {
      const r = Math.hypot(x, y);
      const a = (Math.atan2(y, x) * 180) / Math.PI;
      expect(r).toBeGreaterThan(106);
      expect(r).toBeLessThan(194);
      expect(a).toBeGreaterThan(0);
      expect(a).toBeLessThan(90);
    }
    expect(mapZoneSeats({ d: '', label: [0, 0], area: 0 })).toEqual([]);
  });

  it('lines up parking stalls in one row or two back to back', () => {
    const one = mapZoneStalls(rect, 1);
    expect(one.stalls).toHaveLength(3);
    expect(one.stalls.every((s) => s.back === 'top' && s.height === 60)).toBe(true);
    expect(one.lines.match(/M/g)).toHaveLength(4);
    const two = mapZoneStalls(rect, 2);
    expect(two.stalls).toHaveLength(6);
    expect(two.stalls.filter((s) => s.back === 'bottom')).toHaveLength(3);
    expect(two.lines).toMatch(/H[\d.]+$/);
    expect(mapZoneStalls(ring, 1).stalls).toEqual([]);
  });

  it('seeds a repeatable random source in [0, 1)', () => {
    const a = seededRandom(7);
    const b = seededRandom(7);
    const xs = Array.from({ length: 200 }, () => a());
    expect(xs).toEqual(Array.from({ length: 200 }, () => b()));
    expect(xs.every((x) => x >= 0 && x < 1)).toBe(true);
    expect(seededRandom(8)()).not.toBe(xs[0]);
    expect(new Set(xs).size).toBe(200);
  });

  it('scatters points inside rectangles, ring sectors and half discs', () => {
    const rnd = seededRandom(1);
    const inRect = mapZoneScatter(rect, 50, rnd);
    expect(inRect).toHaveLength(50);
    inRect.forEach(([x, y]) => {
      expect(x).toBeGreaterThanOrEqual(18);
      expect(x).toBeLessThanOrEqual(94);
      expect(y).toBeGreaterThanOrEqual(18);
      expect(y).toBeLessThanOrEqual(54);
    });
    mapZoneScatter(ring, 50, rnd).forEach(([x, y]) => {
      const r = Math.hypot(x, y);
      expect(r).toBeGreaterThanOrEqual(116 - 1e-9);
      expect(r).toBeLessThanOrEqual(184 + 1e-9);
      expect(x).toBeGreaterThan(0);
      expect(y).toBeGreaterThan(0);
    });
    mapZoneScatter(pie, 50, rnd).forEach(([x, y]) => {
      expect(Math.hypot(x, y)).toBeLessThanOrEqual(84 + 1e-9);
      expect(y).toBeLessThanOrEqual(0);
    });
    expect(mapZoneScatter(rect, 0, rnd)).toEqual([]);
  });
});

describe('zone level', () => {
  it('rises from the bottom of a rectangle, with a waterline until full', () => {
    expect(mapZoneLevelPaths(rect, 0)).toEqual({ level: '', waterline: '' });
    const half = mapZoneLevelPaths(rect, 0.5);
    expect(half.level).toBe('M2,36h108V70h-108Z');
    expect(half.waterline).toBe('M2,36h108');
    expect(mapZoneLevelPaths(rect, 1)).toEqual({ level: 'M2,2h108V70h-108Z', waterline: '' });
  });

  it('rises outwards in a sector, closing on the inner arc or the centre', () => {
    expect(mapZoneLevelPaths(ring, 0)).toEqual({ level: '', waterline: '' });
    const r = mapZoneLevelPaths(ring, 0.5);
    expect(r.level.endsWith('Z')).toBe(true);
    expect(r.level).toContain('A102,102 0 0 0');
    expect(r.waterline).toContain('A150,150 0 0 1');
    const p = mapZoneLevelPaths(pie, 0.5);
    expect(p.level.endsWith('L0,0Z')).toBe(true);
    expect(mapZoneLevelPaths(pie, 1).waterline).toBe('');
  });

  it('steps occupancy at 35, 55, 75 and 90%', () => {
    expect([0, 0.34, 0.35, 0.549, 0.55, 0.75, 0.89, 0.9, 1].map(mapZoneStep)).toEqual([0, 0, 1, 1, 2, 3, 3, 4, 4]);
  });
});
