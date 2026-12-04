import { describe, expect, it } from 'vitest';
import {
  arcPaths,
  arcPoints,
  circlePath,
  equalEarth,
  equalEarthFit,
  flatOutlinePath,
  geoDistance,
  geoInterpolate,
  graticule,
  orthographic,
  orthographicLinesPath,
  orthographicPolygonsPath,
  polygonsPath,
  projectedPath,
  worldLand,
  worldLandWithoutAntarctica,
  type GeoCoordinates,
  type GeoPolygon,
} from './geo';

const close = (a: number[], b: number[], digits = 6) => a.forEach((v, i) => expect(v).toBeCloseTo(b[i]!, digits));

describe('world land', () => {
  it('decodes once into lon/lat polygons inside the world', () => {
    const land = worldLand();
    expect(land.length).toBeGreaterThan(50);
    expect(worldLand()).toBe(land);
    for (const p of land)
      for (const c of p[0]!) {
        expect(c[0]).toBeGreaterThanOrEqual(-180);
        expect(c[0]).toBeLessThanOrEqual(180);
        expect(c[1]).toBeGreaterThanOrEqual(-90);
        expect(c[1]).toBeLessThanOrEqual(90);
      }
  });

  it('drops Antarctica (and only polygons that reach south of 60°S)', () => {
    const all = worldLand();
    const no = worldLandWithoutAntarctica();
    expect(worldLandWithoutAntarctica()).toBe(no);
    expect(no.length).toBeLessThan(all.length);
    expect(no.every((p) => Math.min(...p[0]!.map((c) => c[1])) > -60)).toBe(true);
    expect(all.some((p) => Math.min(...p[0]!.map((c) => c[1])) < -80)).toBe(true);
  });
});

describe('great circles', () => {
  it('measures arcs in radians, symmetric, zero for the same place', () => {
    expect(geoDistance([0, 0], [90, 0])).toBeCloseTo(Math.PI / 2);
    expect(geoDistance([0, 0], [180, 0])).toBeCloseTo(Math.PI);
    expect(geoDistance([0, 90], [0, -90])).toBeCloseTo(Math.PI);
    expect(geoDistance([12, 34], [12, 34])).toBe(0);
    const a: GeoCoordinates = [-0.13, 51.5];
    const b: GeoCoordinates = [139.7, 35.7];
    expect(geoDistance(a, b)).toBeCloseTo(geoDistance(b, a), 12);
  });

  it('treats the antimeridian as continuous and every longitude at a pole as one point', () => {
    expect(geoDistance([179, 0], [-179, 0])).toBeCloseTo((2 * Math.PI) / 180);
    expect(geoDistance([0, 90], [120, 90])).toBeCloseTo(0);
  });

  it('interpolates along the circle: ends, midpoint, and the short way across ±180°', () => {
    const ip = geoInterpolate([0, 0], [90, 0]);
    close(ip(0), [0, 0]);
    close(ip(1), [90, 0]);
    close(ip(0.5), [45, 0]);
    const across = geoInterpolate([170, 0], [-170, 0])(0.5);
    expect(Math.abs(across[0])).toBeCloseTo(180);
    // a meridian through the pole
    close(geoInterpolate([0, 60], [180, 60])(0.5), [geoInterpolate([0, 60], [180, 60])(0.5)[0], 90], 6);
  });

  it('returns the start for a zero-length arc instead of dividing by zero', () => {
    const ip = geoInterpolate([10, 20], [10, 20]);
    expect(ip(0.3)).toEqual([10, 20]);
    expect(ip(0.3).every(Number.isFinite)).toBe(true);
  });

  it('draws a graticule of meridians and parallels, skipping the poles', () => {
    const g = graticule(30);
    const meridians = g.filter((l) => l.every((c) => c[0] === l[0]![0]));
    expect(meridians).toHaveLength(12);
    meridians.forEach((m) => {
      expect(m[0]![1]).toBe(-80);
      expect(m[m.length - 1]![1]).toBe(80);
    });
    const parallels = g.filter((l) => l.every((c) => c[1] === l[0]![1]) && l.length > 100);
    expect(parallels.map((l) => l[0]![1])).toEqual([-60, -30, 0, 30, 60]);
    expect(graticule(30, [0, 45]).filter((l) => l.length > 100).map((l) => l[0]![1])).toEqual([0, 30]);
  });
});

describe('orthographic globe', () => {
  const o = orthographic(100, [200, 150], [-10, -20]);

  it('puts the view centre at the translate, in front', () => {
    close(o.project([10, 20]), [200, 150]);
    expect(o.depth([10, 20])).toBeCloseTo(1);
    expect(o.depth([-170, -20])).toBeCloseTo(-1);
    expect(o.scale).toBe(100);
    expect(o.translate).toEqual([200, 150]);
    expect(o.rotate).toEqual([-10, -20]);
  });

  it('round-trips near-side places through invert', () => {
    for (const c of [
      [10, 20],
      [40, 50],
      [-30, -10],
      [60, 0],
    ] as GeoCoordinates[]) {
      expect(o.depth(c)).toBeGreaterThan(0);
      close(o.invert(o.project(c))!, c, 6);
    }
  });

  it('is null off the disc and on the rim lands on the horizon', () => {
    expect(o.invert([200 + 101, 150])).toBeNull();
    expect(o.invert([0, 0])).toBeNull();
    const rim = o.invert([300, 150])!;
    expect(o.depth(rim)).toBeCloseTo(0, 5);
  });

  it('keeps north up and east right at rotate 0', () => {
    const g = orthographic(50, [0, 0], [0, 0]);
    close(g.project([0, 90]), [0, -50]);
    close(g.project([90, 0]), [50, 0]);
  });
});

describe('globe clipping', () => {
  const o = orthographic(100, [0, 0], [0, 0]);
  const square = (lon: number, lat: number, s: number): GeoPolygon => [
    [
      [lon - s, lat - s],
      [lon - s, lat + s],
      [lon + s, lat + s],
      [lon + s, lat - s],
      [lon - s, lat - s],
    ],
  ];

  it('draws a ring fully in front as a plain closed path and drops it on the back', () => {
    const front = orthographicPolygonsPath([square(0, 0, 10)], o);
    expect(front.startsWith('M')).toBe(true);
    expect(front.endsWith('Z')).toBe(true);
    expect(front).not.toContain('A');
    expect(orthographicPolygonsPath([square(0, 0, 10)], o, 'back')).toBe('');
    expect(orthographicPolygonsPath([square(180, 0, 10)], o)).toBe('');
    expect(orthographicPolygonsPath([square(180, 0, 10)], o, 'back')).not.toBe('');
  });

  it('closes a ring that crosses the rim along the rim with arcs', () => {
    const d = orthographicPolygonsPath([square(90, 0, 20)], o);
    expect(d).toMatch(/^M/);
    expect(d).toContain('A100,100');
    expect(d.endsWith('Z')).toBe(true);
    expect(orthographicPolygonsPath([], o)).toBe('');
  });

  it('cuts lines at the rim, starting a new run where they come back', () => {
    const meridian: GeoCoordinates[] = [];
    for (let lon = -180; lon <= 180; lon += 10) meridian.push([lon, 0]);
    const d = orthographicLinesPath([meridian], o);
    expect(d.startsWith('M')).toBe(true);
    // enters once from the back and leaves: one M at the entry edge
    expect(d.match(/M/g)).toHaveLength(1);
    const xs = [...d.matchAll(/[ML](-?[\d.]+),(-?[\d.]+)/g)].map((m) => Number(m[1]));
    expect(Math.min(...xs)).toBeCloseTo(-100, 0);
    expect(orthographicLinesPath([meridian], o, 'back').match(/M/g)!.length).toBeGreaterThanOrEqual(1);
    expect(orthographicLinesPath([[[180, 0], [170, 0]]], o)).toBe('');
  });

  it('draws a circle as two arcs', () => {
    expect(circlePath(10, 20, 5)).toBe('M5,20a5,5 0 1,0 10,0a5,5 0 1,0 -10,0Z');
  });
});

describe('Equal Earth', () => {
  it('maps the origin to the translate and keeps y up as screen y down', () => {
    const p = equalEarth(100, [300, 200]);
    close(p.project([0, 0]), [300, 200]);
    expect(p.project([0, 45])[1]).toBeLessThan(200);
    expect(p.project([90, 0])[0]).toBeGreaterThan(300);
    expect(p.scale).toBe(100);
  });

  it('is symmetric about the equator and the prime meridian', () => {
    const p = equalEarth(1, [0, 0]);
    const a = p.project([40, 30]);
    const b = p.project([-40, -30]);
    close(a, [-b[0], -b[1]], 9);
  });

  it('round-trips through invert, the poles and the antimeridian included', () => {
    const p = equalEarth(150, [480, 250]);
    for (const c of [
      [0, 0],
      [-122.4, 37.8],
      [139.7, 35.7],
      [180, 0],
      [-180, 45],
      [20, 89.9],
      [0, -89.9],
    ] as GeoCoordinates[])
      close(p.invert(p.project(c)), c, 4);
  });

  it('fits polygons inside a box, centred on the free axis', () => {
    const fit = equalEarthFit(worldLand(), 10, 12, 990, 588);
    const p = equalEarth(fit.scale, fit.translate);
    let x0 = Infinity;
    let x1 = -Infinity;
    let y0 = Infinity;
    let y1 = -Infinity;
    for (const poly of worldLand())
      for (const c of poly[0]!) {
        const [x, y] = p.project(c);
        x0 = Math.min(x0, x);
        x1 = Math.max(x1, x);
        y0 = Math.min(y0, y);
        y1 = Math.max(y1, y);
      }
    expect(x0).toBeGreaterThanOrEqual(10 - 1e-6);
    expect(x1).toBeLessThanOrEqual(990 + 1e-6);
    expect(y0).toBeGreaterThanOrEqual(12 - 1e-6);
    expect(y1).toBeLessThanOrEqual(588 + 1e-6);
    // touches the box on at least one axis, centred on both
    expect(Math.min(x0 - 10, y0 - 12)).toBeCloseTo(0, 6);
    expect((x0 + x1) / 2).toBeCloseTo(500, 6);
    expect((y0 + y1) / 2).toBeCloseTo(300, 6);
  });
});

describe('flat paths', () => {
  const id = (c: GeoCoordinates): [number, number] => [c[0], -c[1]];

  it('writes polygons closed and polylines open, rounded to 0.1', () => {
    expect(
      projectedPath(
        [
          [
            [0, 0],
            [1.234, 2.26],
          ],
        ],
        id,
      ),
    ).toBe('M0,0L1.2,-2.3Z');
    expect(projectedPath([[[0, 0], [1, 1]]], id, false)).toBe('M0,0L1,-1');
    expect(projectedPath([[]], id)).toBe('');
    expect(projectedPath([], id)).toBe('');
  });

  it('draws a ring that crosses the antimeridian twice, from either side', () => {
    const fiji: GeoPolygon = [
      [
        [178, -16],
        [-178, -16],
        [-178, -18],
        [178, -18],
        [178, -16],
      ],
    ];
    const d = polygonsPath([fiji], id);
    expect(d.match(/M/g)).toHaveLength(2);
    // continuous: no segment jumps across the world
    const xs = [...d.matchAll(/[ML](-?[\d.]+),/g)].map((m) => Number(m[1]));
    expect(xs).toContain(182);
    expect(xs).toContain(-182);
    const plain: GeoPolygon = [
      [
        [0, 0],
        [10, 0],
        [10, 10],
        [0, 0],
      ],
    ];
    expect(polygonsPath([plain], id).match(/M/g)).toHaveLength(1);
  });

  it('outlines the world along ±180° from pole to pole', () => {
    const d = flatOutlinePath(id);
    expect(d.startsWith('M180,90')).toBe(true);
    expect(d).toContain('L-180,-90');
    expect(d.endsWith('Z')).toBe(true);
  });
});

describe('route arcs', () => {
  const id = (c: GeoCoordinates): [number, number] => [c[0], -c[1]];

  it('bows a flat arc upwards and keeps its ends on the places', () => {
    const pts = arcPoints([0, 0], [60, 0], id, undefined, 8);
    expect(pts).toHaveLength(9);
    close(pts[0]!.p, [0, 0]);
    close(pts[8]!.p, [60, 0]);
    expect(pts[4]!.p[1]).toBeLessThan(0);
    expect(pts.every((q) => q.front)).toBe(true);
  });

  it('lifts a globe arc off the surface and marks the part behind it', () => {
    const o = orthographic(100, [0, 0], [0, 0]);
    const pts = arcPoints([-60, 0], [60, 0], o.project, { centre: [0, 0], radius: 100, depth: o.depth }, 16);
    expect(pts.every((q) => q.front)).toBe(true);
    expect(Math.hypot(...pts[8]!.p)).toBeGreaterThan(Math.hypot(...o.project([0, 0])));
    const back = arcPoints([120, 10], [-120, 10], o.project, { centre: [0, 0], radius: 100, depth: o.depth }, 16);
    expect(back.some((q) => !q.front)).toBe(true);
  });

  it('splits drawn arcs into front and behind runs by progress', () => {
    const pts = [
      { p: [0, 0] as [number, number], front: true },
      { p: [1, 0] as [number, number], front: true },
      { p: [2, 0] as [number, number], front: false },
      { p: [3, 0] as [number, number], front: false },
      { p: [4, 0] as [number, number], front: true },
    ];
    expect(arcPaths(pts)).toEqual({ front: 'M0,0L1,0M4,0', behind: 'M2,0L3,0' });
    expect(arcPaths(pts, 0.5)).toEqual({ front: 'M0,0L1,0', behind: 'M2,0' });
    expect(arcPaths(pts, 0)).toEqual({ front: '', behind: '' });
    expect(arcPaths(pts, 5)).toEqual(arcPaths(pts, 1));
    expect(arcPaths([])).toEqual({ front: '', behind: '' });
  });
});
