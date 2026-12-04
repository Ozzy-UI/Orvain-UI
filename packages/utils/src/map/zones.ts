/**
 * MapZone geometry for a plan (GeoMap `appearance="plan"`): ring sectors and
 * rectangles inset by half the 4px gap, the seats, stalls and scattered units
 * drawn inside them, and the level that rises inside a zone (`fill="level"`).
 */

export type MapZoneShape =
  | { kind: 'sector'; cx: number; cy: number; r0: number; r1: number; a0: number; a1: number; label?: [number, number] }
  | { kind: 'rect'; x: number; y: number; width: number; height: number; label?: [number, number] };

export interface MapZoneGeometry {
  /** The zone's outline, inset. */
  d: string;
  /** Where its label sits. */
  label: [number, number];
  /** Rectangles: the inset box. */
  box?: [number, number, number, number];
  /** Sectors: the inset radii and the angles. */
  sector?: { cx: number; cy: number; R0: number; R1: number; a0: number; a1: number };
  /** Its area in plan units. */
  area: number;
}

/** Half the 4px gap plus the 4px rounding stroke. */
const MAP_ZONE_INSET = 6;
const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
const f1 = (n: number) => Math.round(n * 10) / 10;
const pt = (cx: number, cy: number, r: number, a: number): [number, number] => [cx + r * Math.cos(rad(a)), cy + r * Math.sin(rad(a))];

export function mapZoneGeometry(s: MapZoneShape): MapZoneGeometry {
  const INS = MAP_ZONE_INSET;
  if (s.kind === 'rect') {
    const x = s.x + INS;
    const y = s.y + INS;
    const w = s.width - INS * 2;
    const h = s.height - INS * 2;
    return { d: `M${x},${y}h${w}v${h}h${-w}Z`, label: s.label ?? [s.x + s.width / 2, s.y + s.height / 2], box: [x, y, w, h], area: s.width * s.height };
  }
  const { cx, cy, r0, r1, a0, a1 } = s;
  const R1 = r1 - INS;
  const area = ((r1 ** 2 - r0 ** 2) * rad(a1 - a0)) / 2;
  if (r0 <= 0) {
    const x = Math.sqrt(R1 * R1 - INS * INS);
    return {
      d: `M${f1(cx - x)},${f1(cy - INS)}A${R1},${R1} 0 0 1 ${f1(cx + x)},${f1(cy - INS)}Z`,
      label: s.label ?? [cx, cy - R1 * 0.52],
      sector: { cx, cy, R0: 0, R1, a0, a1 },
      area,
    };
  }
  const R0 = r0 + INS;
  const o0 = a0 + deg(INS / R1);
  const o1 = a1 - deg(INS / R1);
  const i0 = a0 + deg(INS / R0);
  const i1 = a1 - deg(INS / R0);
  const lg = o1 - o0 > 180 ? 1 : 0;
  const [x1, y1] = pt(cx, cy, R1, o0);
  const [x2, y2] = pt(cx, cy, R1, o1);
  const [x3, y3] = pt(cx, cy, R0, i1);
  const [x4, y4] = pt(cx, cy, R0, i0);
  return {
    d: `M${f1(x1)},${f1(y1)}A${R1},${R1} 0 ${lg} 1 ${f1(x2)},${f1(y2)}L${f1(x3)},${f1(y3)}A${R0},${R0} 0 ${lg} 0 ${f1(x4)},${f1(y4)}Z`,
    label: s.label ?? pt(cx, cy, (R0 + R1) / 2, (a0 + a1) / 2),
    sector: { cx, cy, R0, R1, a0, a1 },
    area,
  };
}

/** Seats: along arcs inside a sector, or a grid inside a rectangle. */
export function mapZoneSeats(g: MapZoneGeometry): [number, number][] {
  const INS = MAP_ZONE_INSET;
  const out: [number, number][] = [];
  if (g.sector) {
    const { cx, cy, R0, R1, a0, a1 } = g.sector;
    for (let r = R0 + 9; r <= R1 - 7; r += 14.5) {
      const m = deg(8 / r);
      const A0 = a0 + m + deg(INS / r);
      const A1 = a1 - m - deg(INS / r);
      const n = Math.max(1, Math.floor((rad(A1 - A0) * r) / 12.5) + 1);
      for (let k = 0; k < n; k++) out.push(pt(cx, cy, r, n === 1 ? (A0 + A1) / 2 : A0 + ((A1 - A0) * k) / (n - 1)));
    }
  } else if (g.box) {
    const [x, y, w, h] = g.box;
    const cols = Math.floor((w - 14) / 12.5) + 1;
    const rows = Math.floor((h - 14) / 14.5) + 1;
    const ox = x + (w - (cols - 1) * 12.5) / 2;
    const oy = y + (h - (rows - 1) * 14.5) / 2;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) out.push([ox + i * 12.5, oy + j * 14.5]);
  }
  return out;
}

export interface MapZoneStall {
  x: number;
  y: number;
  width: number;
  height: number;
  /** Which side the car backs onto. */
  back: 'top' | 'bottom';
}
/** Parking stalls along a rectangle: one row, or two rows back to back, with their lines. */
export function mapZoneStalls(g: MapZoneGeometry, rows: 1 | 2): { stalls: MapZoneStall[]; lines: string } {
  const [x, y, w, h] = g.box ?? [0, 0, 0, 0];
  const sw = 25;
  const n = Math.floor((w - 6) / sw);
  const ox = x + (w - n * sw) / 2;
  const dh = h / rows;
  const stalls: MapZoneStall[] = [];
  let lines = '';
  for (let r = 0; r < rows; r++)
    for (let i = 0; i < n; i++) stalls.push({ x: ox + i * sw, y: y + r * dh, width: sw, height: dh, back: rows === 2 && r === 1 ? 'bottom' : 'top' });
  for (let i = 0; i <= n; i++) lines += `M${f1(ox + i * sw)},${f1(y + 7)}V${f1(y + h - 7)}`;
  if (rows === 2) lines += `M${f1(ox)},${f1(y + h / 2)}H${f1(ox + n * sw)}`;
  return { stalls, lines };
}

/** A seeded random number source (mulberry32), so scattered units land in the same place every time. */
export function seededRandom(seed: number): () => number {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** `n` points scattered inside a zone (people, couriers). */
export function mapZoneScatter(g: MapZoneGeometry, n: number, random: () => number): [number, number][] {
  const out: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    if (g.box) {
      const [x, y, w, h] = g.box;
      out.push([x + 12 + random() * (w - 24), y + 12 + random() * (h - 24)]);
    } else if (g.sector) {
      const { cx, cy, R0, R1, a0, a1 } = g.sector;
      if (R0 <= 0) {
        const rr = 14 + Math.sqrt(random()) * (R1 - 24);
        out.push(pt(cx, cy, rr, 192 + random() * 156));
      } else {
        const rr = Math.sqrt(random() * ((R1 - 10) ** 2 - (R0 + 10) ** 2) + (R0 + 10) ** 2);
        const m = deg(12 / rr);
        out.push(pt(cx, cy, rr, a0 + m + random() * (a1 - a0 - 2 * m)));
      }
    }
  }
  return out;
}

/**
 * `fill="level"`: the tint that rises inside a zone to a share `o` (outward
 * from the centre on a sector, bottom up on a rectangle), and its waterline.
 * Both are drawn under the zone's own mask, so they overshoot the edges.
 */
export function mapZoneLevelPaths(g: MapZoneGeometry, o: number): { level: string; waterline: string } {
  if (g.sector) {
    const { cx, cy, R0, R1, a0, a1 } = g.sector;
    const ri = R0 ? R0 - 4 : 0;
    const ro = R1 + 4;
    const rl = ri + (ro - ri) * o;
    if (rl <= ri + 0.2) return { level: '', waterline: '' };
    const A0 = a0 - 3;
    const A1 = a1 + 3;
    const am = (A0 + A1) / 2;
    const P = (r: number, a: number) => pt(cx, cy, r, a).map(f1).join(',');
    const arc = (r: number, to: number, sw: number) => {
      const [x, y] = pt(cx, cy, r, to);
      return `A${f1(r)},${f1(r)} 0 0 ${sw} ${f1(x)},${f1(y)}`;
    };
    const top = `M${P(rl, A0)}${arc(rl, am, 1)}${arc(rl, A1, 1)}`;
    const level = top + (ri ? `L${P(ri, A1)}${arc(ri, am, 0)}${arc(ri, A0, 0)}Z` : `L${cx},${cy}Z`);
    return { level, waterline: o >= 0.995 ? '' : top };
  }
  if (!g.box || o <= 0.002) return { level: '', waterline: '' };
  const [x, y, w, h] = g.box;
  const X0 = x - 4;
  const W2 = w + 8;
  const top = y + h + 4 - (h + 8) * o;
  return { level: `M${X0},${f1(top)}h${W2}V${y + h + 4}h${-W2}Z`, waterline: o >= 0.995 ? '' : `M${X0},${f1(top)}h${W2}` };
}

/** The occupancy step a zone's tint and meter take: 0 under 35%, 4 from 90%. */
export function mapZoneStep(o: number): 0 | 1 | 2 | 3 | 4 {
  return o >= 0.9 ? 4 : o >= 0.75 ? 3 : o >= 0.55 ? 2 : o >= 0.35 ? 1 : 0;
}

/**
 * The radial layout utility: rings of sectors around one centre (a city's
 * delivery fan, a theatre's tiers). Each ring is `[innerRadius, outerRadius,
 * angles]`, where `angles` holds the edges between its sectors, in degrees.
 */
export function radialZones(cx: number, cy: number, rings: [number, number, number[]][]): Extract<MapZoneShape, { kind: 'sector' }>[][] {
  return rings.map(([r0, r1, as]) => as.slice(0, -1).map((a0, i) => ({ kind: 'sector' as const, cx, cy, r0, r1, a0, a1: as[i + 1]! })));
}
