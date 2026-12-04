/**
 * GeoMap `appearance="area"`: a city drawn like a printed map from a small
 * description (district seeds, parks, main roads, a shore), in plan units.
 * City blocks are the land and the streets are the gaps between them.
 * Also the polyline helpers routes and couriers move along.
 */
import { seededRandom } from './zones';

export type MapPoint = [number, number];

export interface GeoMapAreaDistrict {
  /** The district's seed point: its Voronoi cell is its extent. */
  at: MapPoint;
  /** The street grid's angle, in degrees. */
  angle: number;
  /** Street spacing, in plan units. */
  spacing: number;
  /** Block length over block depth. Default 1. */
  ratio?: number;
  /** How far the old-town streets bend, in plan units. Default 0. */
  warp?: number;
}
export interface GeoMapAreaPark {
  at: MapPoint;
  rx: number;
  ry: number;
  /** In radians. */
  rotate?: number;
}
export interface GeoMapAreaLabel {
  text: string;
  at: MapPoint;
  /** Water names are set in italic, in the water colour. */
  water?: boolean;
}
export interface GeoMapAreaSpec {
  width: number;
  height: number;
  /** Seeds the block pattern. Default 7. */
  seed?: number;
  /** Water south of a wavy shore: `y` plus sine waves `[amplitude, period, phase]`. */
  shore?: { y: number; waves?: [number, number, number][] };
  districts: GeoMapAreaDistrict[];
  parks?: GeoMapAreaPark[];
  /** Main roads, as polylines. */
  roads?: MapPoint[][];
  /** Bridges over the water. */
  bridges?: MapPoint[][];
  labels?: GeoMapAreaLabel[];
}

export interface GeoMapAreaDrawing {
  /** The water body (closed path), or ''. */
  water: string;
  /** The shore line and two depth lines 16 and 38 units out. */
  shore: [string, string, string] | null;
  /** One entry per district: its cell outline (for a clip) and its blocks. */
  districts: { cell: string; blocks: string }[];
  parks: GeoMapAreaPark[];
  roads: string;
  bridges: string;
}

const f1 = (n: number) => (Math.round(n * 10) / 10).toFixed(1);
const warpAt = (x: number, y: number): MapPoint => [
  Math.sin(x * 0.013 + y * 0.004) * 0.6 + Math.sin(y * 0.021 - x * 0.006 + 1.3) * 0.4,
  Math.cos(y * 0.012 + x * 0.005) * 0.6 + Math.sin(x * 0.019 + 2.1) * 0.4,
];

/** The y of a shore at x. */
function shoreY(shore: NonNullable<GeoMapAreaSpec['shore']>, x: number): number {
  return shore.y + (shore.waves ?? []).reduce((s, [a, p, ph]) => s + a * Math.sin(x / p + ph), 0);
}

/** Draws an area map's base layers from its description. Pure: same input, same paths. */
export function geoMapAreaDrawing(spec: GeoMapAreaSpec): GeoMapAreaDrawing {
  const { width: WW, height: WH } = spec;
  const rnd = seededRandom(spec.seed ?? 7);
  let water = '';
  let shore: GeoMapAreaDrawing['shore'] = null;
  if (spec.shore) {
    const s = spec.shore;
    water = `M-80 ${f1(shoreY(s, -80))}`;
    for (let x = -60; x <= WW + 80; x += 20) water += ` L${x} ${f1(shoreY(s, x))}`;
    water += ` L${WW + 80} ${WH + 200} L-80 ${WH + 200}Z`;
    const line = (o: number) => {
      let d = `M-80 ${f1(shoreY(s, -80) + o)}`;
      for (let x = -60; x <= WW + 80; x += 20) d += ` L${x} ${f1(shoreY(s, x) + o)}`;
      return d;
    };
    shore = [line(0), line(16), line(38)];
  }
  const D = spec.districts;
  const districts = D.map((dist, i) => {
    // the district's Voronoi cell
    let poly: MapPoint[] = [
      [-200, -200],
      [WW + 200, -200],
      [WW + 200, WH + 200],
      [-200, WH + 200],
    ];
    const [sx, sy] = dist.at;
    D.forEach((o, j) => {
      if (j === i) return;
      const nx = o.at[0] - sx;
      const ny = o.at[1] - sy;
      const mx = (o.at[0] + sx) / 2;
      const my = (o.at[1] + sy) / 2;
      const inside = (p: MapPoint) => (p[0] - mx) * nx + (p[1] - my) * ny <= 0;
      const out: MapPoint[] = [];
      poly.forEach((p, k) => {
        const q = poly[(k + 1) % poly.length]!;
        const a = inside(p);
        const b = inside(q);
        if (a) out.push(p);
        if (a !== b) {
          const t = ((mx - p[0]) * nx + (my - p[1]) * ny) / ((q[0] - p[0]) * nx + (q[1] - p[1]) * ny);
          out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
        }
      });
      poly = out;
    });
    const cell = `M${poly.map((p) => `${f1(p[0])} ${f1(p[1])}`).join(' L')}Z`;
    const a = (dist.angle * Math.PI) / 180;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const sp = dist.spacing;
    const k = dist.ratio ?? 1;
    const wp = dist.warp ?? 0;
    const xs = poly.map((p) => p[0]);
    const ys = poly.map((p) => p[1]);
    const R2 = Math.hypot(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) / 2 + 40;
    const mx0 = (Math.max(...xs) + Math.min(...xs)) / 2;
    const my0 = (Math.max(...ys) + Math.min(...ys)) / 2;
    let path = '';
    const W2 = (lx: number, ly: number) => {
      const x = mx0 + lx * ca - ly * sa;
      const y = my0 + lx * sa + ly * ca;
      const n = warpAt(x, y);
      return `${f1(x + n[0] * wp)} ${f1(y + n[1] * wp)}`;
    };
    const quad = (x0: number, y0: number, x1: number, y1: number) => {
      path += `M${W2(x0, y0)} L${W2(x1, y0)} L${W2(x1, y1)} L${W2(x0, y1)}Z`;
    };
    const off = (sx * 7 + sy * 3) % sp;
    const g = 3.6;
    for (let lx = -R2 + off; lx <= R2; lx += sp * k)
      for (let ly = -R2 + off; ly <= R2; ly += sp) {
        if (rnd() < 0.07) continue; // a square or a yard
        const x0 = lx + g;
        const x1 = lx + sp * k - g;
        const y0 = ly + g;
        const y1 = ly + sp - g;
        const r = rnd();
        if (r < 0.38) {
          const m = x0 + (x1 - x0) * (0.4 + rnd() * 0.2);
          quad(x0, y0, m - 1.2, y1);
          quad(m + 1.2, y0, x1, y1);
        } else if (r < 0.55) {
          const m = y0 + (y1 - y0) * (0.4 + rnd() * 0.2);
          quad(x0, y0, x1, m - 1.2);
          quad(x0, m + 1.2, x1, y1);
        } else quad(x0, y0, x1, y1);
      }
    return { cell, blocks: path };
  });
  const lines = (ls: MapPoint[][] = []) => ls.map((r) => `M${r.map((p) => `${p[0]} ${p[1]}`).join(' L')}`).join('');
  return { water, shore, districts, parks: spec.parks ?? [], roads: lines(spec.roads), bridges: lines(spec.bridges) };
}

export interface MapPolyline {
  points: MapPoint[];
  /** Its length, in plan units. */
  length: number;
  /** The point (and heading, in radians) a distance along. */
  at(d: number): { x: number; y: number; angle: number };
  /** The points between two distances. */
  slice(d0: number, d1: number): MapPoint[];
}

/** A polyline you can walk along: routes, roads, couriers. */
export function mapPolyline(points: MapPoint[]): MapPolyline {
  const cum = [0];
  for (let i = 1; i < points.length; i++) cum.push(cum[i - 1]! + Math.hypot(points[i]![0] - points[i - 1]![0], points[i]![1] - points[i - 1]![1]));
  const length = cum[cum.length - 1] ?? 0;
  const at = (d: number) => {
    d = Math.max(0, Math.min(length, d));
    let i = 1;
    while (i < cum.length - 1 && cum[i]! < d) i++;
    const a = points[i - 1] ?? points[0]!;
    const b = points[i] ?? a;
    const f = (d - (cum[i - 1] ?? 0)) / ((cum[i] ?? 0) - (cum[i - 1] ?? 0) || 1);
    return { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, angle: Math.atan2(b[1] - a[1], b[0] - a[0]) };
  };
  const slice = (d0: number, d1: number): MapPoint[] => {
    d0 = Math.max(0, d0);
    d1 = Math.min(length, d1);
    if (d1 <= d0) return [];
    const s = at(d0);
    const out: MapPoint[] = [[s.x, s.y]];
    for (let i = 1; i < points.length - 1; i++) if (cum[i]! > d0 && cum[i]! < d1) out.push(points[i]!);
    const e = at(d1);
    out.push([e.x, e.y]);
    return out;
  };
  return { points, length, at, slice };
}

/** Screen points as an SVG polyline path. */
export function screenPolylinePath(pts: MapPoint[]): string {
  return pts.length ? `M${pts.map((p) => `${f1(p[0])} ${f1(p[1])}`).join(' L')}` : '';
}

/** Quiet chevrons every `gap` px along a screen polyline, pointing the way it runs. */
export function routeChevrons(pts: MapPoint[], gap = 46): string {
  let out = '';
  let acc = gap * 0.6;
  for (let k = 1; k < pts.length; k++) {
    const [x0, y0] = pts[k - 1]!;
    const [x1, y1] = pts[k]!;
    const L = Math.hypot(x1 - x0, y1 - y0);
    if (!L) continue;
    const ux = (x1 - x0) / L;
    const uy = (y1 - y0) / L;
    while (acc < L) {
      const cx = x0 + ux * acc;
      const cy = y0 + uy * acc;
      const a = 3.2;
      const b = 3;
      out += `M${f1(cx - ux * b - uy * a)} ${f1(cy - uy * b + ux * a)} L${f1(cx + ux * b * 0.3)} ${f1(cy + uy * b * 0.3)} L${f1(cx - ux * b + uy * a)} ${f1(cy - uy * b - ux * a)}`;
      acc += gap;
    }
    acc -= L;
  }
  return out;
}

/** A round distance (100 m … 2 km) about 48px or more long at `metresPerPixel`. */
export function mapScaleBar(metresPerPixel: number): { metres: number; width: number } {
  const metres = [100, 200, 250, 500, 1000, 2000].find((m) => m / metresPerPixel >= 48) ?? 2000;
  return { metres, width: metres / metresPerPixel };
}
