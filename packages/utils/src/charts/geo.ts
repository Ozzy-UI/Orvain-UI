import { GEO_COUNTRIES, GEO_G, GEO_H, GEO_W, GEO_X0, GEO_Y0 } from './geoData';

/* Equal Earth (Šavrič et al. 2018): an equal-area world projection. */
const A1 = 1.340264;
const A2 = -0.081106;
const A3 = 0.000893;
const A4 = 0.003796;
const M = Math.sqrt(3) / 2;
const RAD = Math.PI / 180;

/** Equal Earth coordinates of a place, y pointing down. */
function equalEarth(lon: number, lat: number): [number, number] {
  const l = Math.asin(M * Math.sin(lat * RAD));
  const l2 = l * l;
  const l6 = l2 ** 3;
  return [(lon * RAD * Math.cos(l)) / (M * (A1 + 3 * A2 * l2 + l6 * (7 * A3 + 9 * A4 * l2))), -l * (A1 + A2 * l2 + l6 * (A3 + A4 * l2))];
}

export interface GeoCountry {
  name: string;
  /** Rings as flat [x, y, x, y, …] on the geometry grid. */
  rings: number[][];
}

let decoded: GeoCountry[] | undefined;
/** The world's countries (110m), decoded once. */
export function geoCountries(): GeoCountry[] {
  decoded ??= GEO_COUNTRIES.map(([name, enc]) => ({
    name,
    rings: enc.split('|').map((ring) => {
      const out: number[] = [];
      let x = 0;
      let y = 0;
      for (const pt of ring.split(' ')) {
        const [dx, dy] = pt.split(',');
        x += Number(dx);
        y += Number(dy);
        out.push(x, y);
      }
      return out;
    }),
  }));
  return decoded;
}

export interface GeoView {
  /** Longitude and latitude to plot coordinates. */
  project: (lon: number, lat: number) => [number, number];
  /** Grid coordinates to plot coordinates. */
  grid: (x: number, y: number) => [number, number];
  /** A ring as a closed path. */
  ringPath: (ring: number[]) => string;
  /** Centre of the largest ring of a country, in plot coordinates. */
  centroid: (c: GeoCountry) => [number, number];
  /** Bounding box of a country, in plot coordinates. */
  bounds: (c: GeoCountry) => { x: number; y: number; w: number; h: number };
}

/** The world fitted into a w x h plot (centred, aspect kept). */
export function geoView(w: number, h: number): GeoView {
  const s = Math.min((w - 4) / GEO_W, (h - 4) / GEO_H);
  const ox = (w - GEO_W * s) / 2;
  const oy = (h - GEO_H * s) / 2;
  const grid = (x: number, y: number): [number, number] => [ox + x * s, oy + y * s];
  const f1 = (n: number) => Math.round(n * 10) / 10;
  const ringPath = (ring: number[]) => {
    let d = '';
    for (let i = 0; i < ring.length; i += 2) d += `${i ? 'L' : 'M'}${f1(ox + ring[i]! * s)},${f1(oy + ring[i + 1]! * s)}`;
    return `${d}Z`;
  };
  const area = (r: number[]) => {
    let a = 0;
    for (let i = 0; i < r.length; i += 2) {
      const j = (i + 2) % r.length;
      a += r[i]! * r[j + 1]! - r[j]! * r[i + 1]!;
    }
    return a / 2;
  };
  return {
    project: (lon, lat) => {
      const [X, Y] = equalEarth(lon, lat);
      return grid((X - GEO_X0) * GEO_G, (Y - GEO_Y0) * GEO_G);
    },
    grid,
    ringPath,
    centroid: (c) => {
      const ring = c.rings.reduce((a, b) => (Math.abs(area(b)) > Math.abs(area(a)) ? b : a));
      let cx = 0;
      let cy = 0;
      let A = 0;
      for (let i = 0; i < ring.length; i += 2) {
        const j = (i + 2) % ring.length;
        const cr = ring[i]! * ring[j + 1]! - ring[j]! * ring[i + 1]!;
        A += cr;
        cx += (ring[i]! + ring[j]!) * cr;
        cy += (ring[i + 1]! + ring[j + 1]!) * cr;
      }
      return A ? grid(cx / (3 * A), cy / (3 * A)) : grid(ring[0]!, ring[1]!);
    },
    bounds: (c) => {
      let x0 = Infinity;
      let y0 = Infinity;
      let x1 = -Infinity;
      let y1 = -Infinity;
      for (const r of c.rings) {
        for (let i = 0; i < r.length; i += 2) {
          x0 = Math.min(x0, r[i]!);
          x1 = Math.max(x1, r[i]!);
          y0 = Math.min(y0, r[i + 1]!);
          y1 = Math.max(y1, r[i + 1]!);
        }
      }
      const [ax, ay] = grid(x0, y0);
      const [bx, by] = grid(x1, y1);
      return { x: ax, y: ay, w: bx - ax, h: by - ay };
    },
  };
}
