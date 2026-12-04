import { describe, expect, it } from 'vitest';
import { geoMapAreaDrawing, mapPolyline, mapScaleBar, routeChevrons, screenPolylinePath, type GeoMapAreaSpec } from './area';

const spec: GeoMapAreaSpec = {
  width: 800,
  height: 600,
  shore: { y: 450, waves: [[10, 40, 0]] },
  districts: [
    { at: [200, 200], angle: 0, spacing: 40 },
    { at: [600, 200], angle: 30, spacing: 32, ratio: 1.5, warp: 4 },
  ],
  parks: [{ at: [300, 300], rx: 40, ry: 20 }],
  roads: [
    [
      [0, 100],
      [800, 100],
    ],
  ],
  bridges: [
    [
      [400, 400],
      [400, 520],
    ],
  ],
};
const nums = (d: string) => [...d.matchAll(/-?\d+(?:\.\d+)?/g)].map((m) => Number(m[0]));

describe('area drawing', () => {
  it('is pure: the same spec draws the same paths, another seed other blocks', () => {
    const a = geoMapAreaDrawing(spec);
    expect(geoMapAreaDrawing(spec)).toEqual(a);
    const b = geoMapAreaDrawing({ ...spec, seed: 99 });
    expect(b.districts[0]!.blocks).not.toBe(a.districts[0]!.blocks);
    expect(b.districts[0]!.cell).toBe(a.districts[0]!.cell);
  });

  it('draws the water under a wavy shore and two depth lines further out', () => {
    const { water, shore } = geoMapAreaDrawing(spec);
    expect(water.startsWith('M-80 ')).toBe(true);
    expect(water.endsWith('Z')).toBe(true);
    expect(water).toContain('L880 800 L-80 800Z');
    expect(shore).toHaveLength(3);
    const [s0, s16, s38] = shore!.map((d) => nums(d));
    // same x, y pushed out by 16 and 38
    expect(s16![1]! - s0![1]!).toBeCloseTo(16, 0);
    expect(s38![1]! - s0![1]!).toBeCloseTo(38, 0);
    const ys = s0!.filter((_, i) => i % 2 === 1);
    expect(Math.max(...ys)).toBeLessThanOrEqual(460.1);
    expect(Math.min(...ys)).toBeGreaterThanOrEqual(439.9);
  });

  it('has no water without a shore, and passes parks, roads and bridges through', () => {
    const { shore: _shore, ...noShore } = spec;
    const d = geoMapAreaDrawing(noShore);
    expect(d.water).toBe('');
    expect(d.shore).toBeNull();
    expect(d.parks).toEqual(spec.parks);
    expect(d.roads).toBe('M0 100 L800 100');
    expect(d.bridges).toBe('M400 400 L400 520');
    const bare = geoMapAreaDrawing({ width: 100, height: 100, districts: [] });
    expect(bare).toMatchObject({ districts: [], parks: [], roads: '', bridges: '' });
  });

  it('splits the plane into Voronoi cells at the seeds’ bisector', () => {
    const { districts } = geoMapAreaDrawing(spec);
    expect(districts).toHaveLength(2);
    const left = nums(districts[0]!.cell).filter((_, i) => i % 2 === 0);
    const right = nums(districts[1]!.cell).filter((_, i) => i % 2 === 0);
    expect(Math.max(...left)).toBeCloseTo(400);
    expect(Math.min(...right)).toBeCloseTo(400);
    districts.forEach((d) => expect(d.blocks).toMatch(/^M.*Z$/));
    const solo = geoMapAreaDrawing({ width: 100, height: 100, districts: [{ at: [50, 50], angle: 0, spacing: 20 }] });
    expect(solo.districts[0]!.cell).toBe('M-200.0 -200.0 L300.0 -200.0 L300.0 300.0 L-200.0 300.0Z');
  });
});

describe('map polylines', () => {
  const line = mapPolyline([
    [0, 0],
    [30, 0],
    [30, 40],
  ]);

  it('measures its length and walks it with a heading', () => {
    expect(line.length).toBe(70);
    expect(line.at(15)).toEqual({ x: 15, y: 0, angle: 0 });
    const turn = line.at(50);
    expect(turn.x).toBe(30);
    expect(turn.y).toBeCloseTo(20);
    expect(turn.angle).toBeCloseTo(Math.PI / 2);
  });

  it('clamps distances to the ends', () => {
    expect(line.at(-10)).toMatchObject({ x: 0, y: 0 });
    expect(line.at(999)).toMatchObject({ x: 30, y: 40 });
  });

  it('slices between distances, keeping the corners in between', () => {
    expect(line.slice(10, 50)).toEqual([
      [10, 0],
      [30, 0],
      [30, 20],
    ]);
    expect(line.slice(-5, 999)).toEqual([
      [0, 0],
      [30, 0],
      [30, 40],
    ]);
    expect(line.slice(40, 40)).toEqual([]);
    expect(line.slice(50, 10)).toEqual([]);
  });

  it('copes with one point and with none', () => {
    const one = mapPolyline([[5, 5]]);
    expect(one.length).toBe(0);
    expect(one.at(3)).toMatchObject({ x: 5, y: 5 });
    expect(mapPolyline([]).length).toBe(0);
  });
});

describe('route paths', () => {
  it('writes screen polylines to one decimal', () => {
    expect(
      screenPolylinePath([
        [1, 2],
        [3.14159, 4],
      ]),
    ).toBe('M1.0 2.0 L3.1 4.0');
    expect(screenPolylinePath([])).toBe('');
  });

  it('places a chevron every gap px along the line, carrying over corners', () => {
    const straight = routeChevrons(
      [
        [0, 0],
        [200, 0],
      ],
      50,
    );
    // first at 30 (0.6 gap), then 80, 130, 180
    expect(straight.match(/M/g)).toHaveLength(4);
    const bent = routeChevrons(
      [
        [0, 0],
        [100, 0],
        [100, 100],
      ],
      50,
    );
    expect(bent.match(/M/g)).toHaveLength(4);
    expect(routeChevrons([[0, 0]])).toBe('');
    expect(routeChevrons([[0, 0], [0, 0]])).toBe('');
  });

  it('picks the smallest round scale bar at least 48px long', () => {
    expect(mapScaleBar(1)).toEqual({ metres: 100, width: 100 });
    expect(mapScaleBar(3)).toEqual({ metres: 200, width: 200 / 3 });
    expect(mapScaleBar(5)).toEqual({ metres: 250, width: 50 });
    expect(mapScaleBar(15).metres).toBe(1000);
    expect(mapScaleBar(1000)).toEqual({ metres: 2000, width: 2 });
  });
});
