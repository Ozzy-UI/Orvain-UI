/**
 * Map maths shared by GeoMap and the map blocks (React and Vue import the same
 * functions, so both draw the same shapes): the world land, an orthographic
 * globe with hemisphere clipping, the Equal Earth projection, great-circle
 * helpers and SVG path builders.
 */
import { LAND_110M } from './land110m';

/** `[longitude, latitude]` in degrees. */
export type GeoCoordinates = [number, number];
/** A polygon: its outer ring first, then any holes. */
export type GeoPolygon = GeoCoordinates[][];
export type ScreenPoint = [number, number];

const RAD = Math.PI / 180;
const DEG = 180 / Math.PI;
const f1 = (n: number) => (Math.round(n * 10) / 10).toString();

function decodeRing(s: string): GeoCoordinates[] {
  const out: GeoCoordinates[] = [];
  let i = 0;
  let x = 0;
  let y = 0;
  const next = () => {
    let shift = 0;
    let result = 0;
    let b: number;
    do {
      b = s.charCodeAt(i++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);
    return result & 1 ? ~(result >> 1) : result >> 1;
  };
  while (i < s.length) {
    x += next();
    y += next();
    out.push([x / 100, y / 100]);
  }
  return out;
}

let land: GeoPolygon[] | null = null;
/** The world's land as polygons (Natural Earth 1:110m), decoded once. */
export function worldLand(): GeoPolygon[] {
  if (!land) land = LAND_110M.map((p) => p.map(decodeRing));
  return land;
}
let landNoAnt: GeoPolygon[] | null = null;
/** The land without Antarctica: a flat map gives it a third of the frame and it holds no sales. */
export function worldLandWithoutAntarctica(): GeoPolygon[] {
  if (!landNoAnt) landNoAnt = worldLand().filter((p) => Math.min(...p[0]!.map((c) => c[1])) > -60);
  return landNoAnt;
}

/** The great-circle angle between two places, in radians. */
export function geoDistance(a: GeoCoordinates, b: GeoCoordinates): number {
  const dl = (b[0] - a[0]) * RAD;
  const p0 = a[1] * RAD;
  const p1 = b[1] * RAD;
  const s = Math.sin((p1 - p0) / 2) ** 2 + Math.cos(p0) * Math.cos(p1) * Math.sin(dl / 2) ** 2;
  return 2 * Math.asin(Math.min(1, Math.sqrt(s)));
}

const vec = (c: GeoCoordinates): [number, number, number] => {
  const l = c[0] * RAD;
  const p = c[1] * RAD;
  return [Math.cos(p) * Math.cos(l), Math.cos(p) * Math.sin(l), Math.sin(p)];
};

/** The point a share `t` of the way along the great circle from `a` to `b`. */
export function geoInterpolate(a: GeoCoordinates, b: GeoCoordinates): (t: number) => GeoCoordinates {
  const d = geoDistance(a, b);
  const va = vec(a);
  const vb = vec(b);
  return (t) => {
    if (d < 1e-9) return [a[0], a[1]];
    const k0 = Math.sin((1 - t) * d) / Math.sin(d);
    const k1 = Math.sin(t * d) / Math.sin(d);
    const x = k0 * va[0] + k1 * vb[0];
    const y = k0 * va[1] + k1 * vb[1];
    const z = k0 * va[2] + k1 * vb[2];
    return [Math.atan2(y, x) * DEG, Math.atan2(z, Math.hypot(x, y)) * DEG];
  };
}

/** Lines of longitude and latitude every `step` degrees, as polylines. */
export function graticule(step: number, extent: [number, number] = [-90, 90]): GeoCoordinates[][] {
  const lines: GeoCoordinates[][] = [];
  const [lat0, lat1] = extent;
  const m0 = Math.max(-80, lat0);
  const m1 = Math.min(80, lat1);
  for (let lon = -180; lon < 180; lon += step) {
    const l: GeoCoordinates[] = [];
    for (let lat = m0; lat <= m1 + 1e-9; lat += 2.5) l.push([lon, Math.min(lat, m1)]);
    lines.push(l);
  }
  for (let lat = Math.ceil(lat0 / step) * step; lat <= lat1; lat += step) {
    if (Math.abs(lat) >= 90) continue;
    const l: GeoCoordinates[] = [];
    for (let lon = -180; lon <= 180; lon += 2.5) l.push([lon, lat]);
    lines.push(l);
  }
  return lines;
}

/* ── the globe: orthographic ── */

export interface Orthographic {
  scale: number;
  translate: ScreenPoint;
  /** `[λ, φ]` the way d3 writes it: the centre of the view is at `[-λ, -φ]`. */
  rotate: [number, number];
  /** The screen point of a place (the far side projects through the glass). */
  project(c: GeoCoordinates): ScreenPoint;
  /** Above 0 on the near side. */
  depth(c: GeoCoordinates): number;
  /** The place under a screen point, or null off the globe. */
  invert(p: ScreenPoint): GeoCoordinates | null;
}

export function orthographic(scale: number, translate: ScreenPoint, rotate: [number, number]): Orthographic {
  const dl = rotate[0] * RAD;
  const cp = Math.cos(rotate[1] * RAD);
  const sp = Math.sin(rotate[1] * RAD);
  const rot = (c: GeoCoordinates): [number, number, number] => {
    const l = c[0] * RAD + dl;
    const p = c[1] * RAD;
    const x = Math.cos(p) * Math.cos(l);
    const y = Math.cos(p) * Math.sin(l);
    const z = Math.sin(p);
    return [x * cp - z * sp, y, z * cp + x * sp];
  };
  const [tx, ty] = translate;
  return {
    scale,
    translate,
    rotate,
    project: (c) => {
      const r = rot(c);
      return [tx + scale * r[1], ty - scale * r[2]];
    },
    depth: (c) => rot(c)[0],
    invert: ([sx, sy]) => {
      const Y = (sx - tx) / scale;
      const Z = (ty - sy) / scale;
      const q = Y * Y + Z * Z;
      if (q > 1) return null;
      const X = Math.sqrt(1 - q);
      // undo the φ turn, then the λ turn
      const x = X * cp + Z * sp;
      const z = Z * cp - X * sp;
      return [Math.atan2(Y, x) * DEG - rotate[0], Math.asin(Math.max(-1, Math.min(1, z))) * DEG];
    },
  };
}

type V3 = [number, number, number];

/** The rotated unit vector `[X, Y, Z]`: X is depth, (Y, Z) the screen plane. */
function rotator(o: Orthographic) {
  const dl = o.rotate[0] * RAD;
  const cp = Math.cos(o.rotate[1] * RAD);
  const sp = Math.sin(o.rotate[1] * RAD);
  return (c: GeoCoordinates): V3 => {
    const l = c[0] * RAD + dl;
    const p = c[1] * RAD;
    const x = Math.cos(p) * Math.cos(l);
    const y = Math.cos(p) * Math.sin(l);
    const z = Math.sin(p);
    return [x * cp - z * sp, y, z * cp + x * sp];
  };
}

/**
 * Land (or any polygons) clipped to one side of the globe, as an SVG path.
 * Each ring is cut where it crosses the rim into visible runs; a run's exit is
 * joined to the next entry along the rim, always turning the same way (rings
 * wind clockwise around their inside, holes the other way), so a landmass that
 * dips behind the globe several times closes on the right side.
 */
export function orthographicPolygonsPath(polys: GeoPolygon[], o: Orthographic, side: 'front' | 'back' = 'front'): string {
  const rotate = rotator(o);
  const s = side === 'front' ? 1 : -1;
  const [tx, ty] = o.translate;
  const k = o.scale;
  const scr = (v: V3) => `${f1(tx + k * v[1])},${f1(ty - k * v[2])}`;
  const ang = (v: V3) => Math.atan2(-v[2], v[1]);
  const edge = (a: V3, b: V3): V3 => {
    // where the chord a→b crosses the rim plane, pushed back onto the sphere
    const t = a[0] / (a[0] - b[0]);
    const y = a[1] + (b[1] - a[1]) * t;
    const z = a[2] + (b[2] - a[2]) * t;
    const n = Math.hypot(y, z) || 1;
    return [0, y / n, z / n];
  };
  const arc = (from: number, delta: number) => {
    let p = '';
    const steps = Math.max(1, Math.ceil(Math.abs(delta) / (Math.PI / 2)));
    for (let i = 1; i <= steps; i++) {
      const t = from + (delta * i) / steps;
      p += `A${f1(k)},${f1(k)} 0 0 ${delta > 0 ? 1 : 0} ${f1(tx + k * Math.cos(t))},${f1(ty + k * Math.sin(t))}`;
    }
    return p;
  };
  let d = '';
  for (const poly of polys) {
    poly.forEach((ring, ri) => {
      const vs = ring.map(rotate);
      const n = vs.length;
      const vis = vs.map((v) => v[0] * s > 0);
      const first = vis.findIndex((v, i) => v && !vis[(i - 1 + n) % n]);
      if (first < 0) {
        if (vis[0]) d += `M${vs.map(scr).join('L')}Z`;
        return;
      }
      // visible runs, each from its entry on the rim to its exit on the rim
      const runs: { pts: string[]; a0: number; a1: number; used: boolean }[] = [];
      let cur: { pts: string[]; a0: number; a1: number; used: boolean } | null = null;
      for (let j = 0; j < n; j++) {
        const i = (first + j) % n;
        const v = vs[i]!;
        const prev = vs[(i - 1 + n) % n]!;
        if (vis[i]) {
          if (!cur) {
            const e = edge(prev, v);
            cur = { pts: [scr(e)], a0: ang(e), a1: 0, used: false };
          }
          cur.pts.push(scr(v));
        }
        const next = vs[(i + 1) % n]!;
        if (vis[i] && !vis[(i + 1) % n] && cur) {
          const e = edge(v, next);
          cur.pts.push(scr(e));
          cur.a1 = ang(e);
          runs.push(cur);
          cur = null;
        }
      }
      const dir = (ri === 0 ? 1 : -1) * s;
      for (const start of runs) {
        if (start.used) continue;
        let run = start;
        d += `M${run.pts.join('L')}`;
        for (let guard = 0; guard <= runs.length; guard++) {
          run.used = true;
          // the next entry along the rim, turning one way
          let best = start;
          let bestD = Infinity;
          for (const r of runs) {
            if (r.used && r !== start) continue;
            let dd = (r.a0 - run.a1) * dir;
            while (dd < 0) dd += Math.PI * 2;
            while (dd >= Math.PI * 2) dd -= Math.PI * 2;
            if (dd < bestD) {
              bestD = dd;
              best = r;
            }
          }
          d += arc(run.a1, bestD * dir);
          if (best === start) break;
          run = best;
          d += `L${run.pts.join('L')}`;
        }
        d += 'Z';
      }
    });
  }
  return d;
}

/** Polylines (the graticule, a route) clipped to one side of the globe. */
export function orthographicLinesPath(lines: GeoCoordinates[][], o: Orthographic, side: 'front' | 'back' = 'front'): string {
  const rotate = rotator(o);
  const s = side === 'front' ? 1 : -1;
  const [tx, ty] = o.translate;
  const k = o.scale;
  let d = '';
  for (const line of lines) {
    let pen = false;
    let prev: V3 | null = null;
    for (const c of line) {
      const v = rotate(c);
      const vis = v[0] * s > 0;
      if (vis) {
        if (!pen && prev) {
          const t = prev[0] / (prev[0] - v[0]);
          const y = prev[1] + (v[1] - prev[1]) * t;
          const z = prev[2] + (v[2] - prev[2]) * t;
          const n = Math.hypot(y, z) || 1;
          d += `M${f1(tx + (k * y) / n)},${f1(ty - (k * z) / n)}`;
          pen = true;
        }
        d += `${pen ? 'L' : 'M'}${f1(tx + k * v[1])},${f1(ty - k * v[2])}`;
        pen = true;
      } else {
        pen = false;
      }
      prev = v;
    }
  }
  return d;
}

/** A circle as an SVG path (the globe's outline and its atmosphere ring). */
export function circlePath(cx: number, cy: number, r: number): string {
  return `M${f1(cx - r)},${f1(cy)}a${f1(r)},${f1(r)} 0 1,0 ${f1(r * 2)},0a${f1(r)},${f1(r)} 0 1,0 ${f1(-r * 2)},0Z`;
}

/* ── the flat map: Equal Earth ── */

const A1 = 1.340264;
const A2 = -0.081106;
const A3 = 0.000893;
const A4 = 0.003796;
const M = Math.sqrt(3) / 2;

/** Equal Earth at scale 1 (y up), in projection units. */
function equalEarthRaw(c: GeoCoordinates): ScreenPoint {
  const lam = c[0] * RAD;
  const l = Math.asin(M * Math.sin(c[1] * RAD));
  const l2 = l * l;
  const l6 = l2 * l2 * l2;
  return [(lam * Math.cos(l)) / (M * (A1 + 3 * A2 * l2 + l6 * (7 * A3 + 9 * A4 * l2))), l * (A1 + A2 * l2 + l6 * (A3 + A4 * l2))];
}
function equalEarthRawInvert(x: number, y: number): GeoCoordinates {
  let l = y;
  let l2 = l * l;
  let l6 = l2 * l2 * l2;
  for (let i = 0; i < 12; i++) {
    const fy = l * (A1 + A2 * l2 + l6 * (A3 + A4 * l2)) - y;
    const fpy = A1 + 3 * A2 * l2 + l6 * (7 * A3 + 9 * A4 * l2);
    const delta = fy / fpy;
    l -= delta;
    l2 = l * l;
    l6 = l2 * l2 * l2;
    if (Math.abs(delta) < 1e-12) break;
  }
  return [((M * x * (A1 + 3 * A2 * l2 + l6 * (7 * A3 + 9 * A4 * l2))) / Math.cos(l)) * DEG, Math.asin(Math.sin(l) / M) * DEG];
}

/** A flat projection: scale and translate on top of Equal Earth. */
export interface FlatProjection {
  scale: number;
  translate: ScreenPoint;
  project(c: GeoCoordinates): ScreenPoint;
  invert(p: ScreenPoint): GeoCoordinates;
}
export function equalEarth(scale: number, translate: ScreenPoint): FlatProjection {
  return {
    scale,
    translate,
    project: (c) => {
      const p = equalEarthRaw(c);
      return [translate[0] + scale * p[0], translate[1] - scale * p[1]];
    },
    invert: ([x, y]) => equalEarthRawInvert((x - translate[0]) / scale, (translate[1] - y) / scale),
  };
}
/** The Equal Earth scale and translate that fit polygons inside a box. */
export function equalEarthFit(polys: GeoPolygon[], x0: number, y0: number, x1: number, y1: number): { scale: number; translate: ScreenPoint } {
  let bx0 = Infinity;
  let by0 = Infinity;
  let bx1 = -Infinity;
  let by1 = -Infinity;
  for (const p of polys)
    for (const c of p[0]!) {
      const [x, y] = equalEarthRaw(c);
      if (x < bx0) bx0 = x;
      if (x > bx1) bx1 = x;
      if (-y < by0) by0 = -y;
      if (-y > by1) by1 = -y;
    }
  const k = Math.min((x1 - x0) / (bx1 - bx0), (y1 - y0) / (by1 - by0));
  return { scale: k, translate: [x0 + (x1 - x0 - k * (bx0 + bx1)) / 2, y0 + (y1 - y0 - k * (by0 + by1)) / 2] };
}
/** Polygons (or polylines when `closed` is false) through any projection, as an SVG path. */
export function projectedPath(lines: GeoCoordinates[][], project: (c: GeoCoordinates) => ScreenPoint, closed = true): string {
  let d = '';
  for (const l of lines) {
    l.forEach((c, i) => {
      const p = project(c);
      d += `${i ? 'L' : 'M'}${f1(p[0])},${f1(p[1])}`;
    });
    if (closed && l.length) d += 'Z';
  }
  return d;
}
/**
 * Rings that cross the antimeridian (Chukotka, Fiji) are made continuous,
 * running past ±180°, and drawn a second time from the other side. Clip the
 * result with `flatOutlinePath` so nothing shows outside the world.
 */
function unwrapRings(polys: GeoPolygon[]): GeoCoordinates[][] {
  const out: GeoCoordinates[][] = [];
  for (const p of polys)
    for (const ring of p) {
      let shift = 0;
      let crossed = false;
      const r: GeoCoordinates[] = ring.map((c, i) => {
        if (i) {
          const d = c[0] + shift - (ring[i - 1]![0] + shift);
          if (d > 180) {
            shift -= 360;
            crossed = true;
          } else if (d < -180) {
            shift += 360;
            crossed = true;
          }
        }
        return [c[0] + shift, c[1]];
      });
      out.push(r);
      if (!crossed) continue;
      const lo = Math.min(...r.map((c) => c[0]));
      const hi = Math.max(...r.map((c) => c[0]));
      if (hi > 180) out.push(r.map((c) => [c[0] - 360, c[1]]));
      if (lo < -180) out.push(r.map((c) => [c[0] + 360, c[1]]));
    }
  return out;
}
export function polygonsPath(polys: GeoPolygon[], project: (c: GeoCoordinates) => ScreenPoint): string {
  return projectedPath(unwrapRings(polys), project);
}
/** The edge of the world on a flat projection: the ±180° meridians, pole to pole. */
export function flatOutlinePath(project: (c: GeoCoordinates) => ScreenPoint): string {
  const ring: GeoCoordinates[] = [];
  for (let lat = -90; lat <= 90; lat += 2) ring.push([180, lat]);
  for (let lat = 90; lat >= -90; lat -= 2) ring.push([-180, lat]);
  return projectedPath([ring], project);
}

/* ── routes ── */

/**
 * The points of an arc from `a` to `b` on the screen: the great circle,
 * lifted off the globe (or bowed upwards on a flat map), each with whether it
 * is in front (false where it passes behind the globe).
 */
export function arcPoints(
  a: GeoCoordinates,
  b: GeoCoordinates,
  project: (c: GeoCoordinates) => ScreenPoint,
  globe?: { centre: ScreenPoint; radius: number; depth: (c: GeoCoordinates) => number },
  n = 64,
): { p: ScreenPoint; front: boolean }[] {
  const ip = geoInterpolate(a, b);
  const dist = geoDistance(a, b);
  const pts: { p: ScreenPoint; front: boolean }[] = [];
  if (globe) {
    const [cx, cy] = globe.centre;
    const lift = Math.min(0.22, dist * 0.32);
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const ll = ip(t);
      const k = 1 + Math.sin(Math.PI * t) * lift;
      const q = project(ll);
      const s: ScreenPoint = [cx + (q[0] - cx) * k, cy + (q[1] - cy) * k];
      const behind = globe.depth(ll) < 0;
      const inside = Math.hypot(s[0] - cx, s[1] - cy) < globe.radius;
      pts.push({ p: s, front: !(behind && inside) });
    }
    // a gentle sideways bow away from the globe's centre, so the route reads as an arc
    const a0 = pts[0]!.p;
    const a1 = pts[n]!.p;
    const dx = a1[0] - a0[0];
    const dy = a1[1] - a0[1];
    const len = Math.hypot(dx, dy) || 1;
    let nx = dy / len;
    let ny = -dx / len;
    const mx = (a0[0] + a1[0]) / 2 - cx;
    const my = (a0[1] + a1[1]) / 2 - cy;
    if (nx * mx + ny * my < 0) {
      nx = -nx;
      ny = -ny;
    }
    pts.forEach((q, i) => {
      const o = Math.sin((Math.PI * i) / n) * Math.min(len * 0.14, 46);
      q.p = [q.p[0] + nx * o, q.p[1] + ny * o];
    });
    return pts;
  }
  const raw: ScreenPoint[] = [];
  for (let i = 0; i <= n; i++) raw.push(project(ip(i / n)));
  const p0 = raw[0]!;
  const p1 = raw[n]!;
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const len = Math.hypot(dx, dy) || 1;
  const nx = dy / len;
  const ny = -dx / len;
  const bx = ny > 0 ? -nx : nx;
  const by = ny > 0 ? -ny : ny;
  raw.forEach((p, i) => {
    const o = Math.sin((Math.PI * i) / n) * Math.min(len * 0.16, 70);
    pts.push({ p: [p[0] + bx * o, p[1] + by * o], front: true });
  });
  return pts;
}

/** Splits arc points drawn up to a share `progress` into the front and behind paths. */
export function arcPaths(pts: { p: ScreenPoint; front: boolean }[], progress = 1): { front: string; behind: string } {
  const n = Math.max(1, Math.round((pts.length - 1) * Math.max(0, Math.min(1, progress))));
  let front = '';
  let behind = '';
  let pf = false;
  let pb = false;
  if (progress <= 0) return { front, behind };
  for (let i = 0; i <= n && i < pts.length; i++) {
    const { p, front: f } = pts[i]!;
    const xy = `${f1(p[0])},${f1(p[1])}`;
    if (f) {
      front += (pf ? 'L' : 'M') + xy;
      pf = true;
      pb = false;
    } else {
      behind += (pb ? 'L' : 'M') + xy;
      pb = true;
      pf = false;
    }
  }
  return { front, behind };
}
