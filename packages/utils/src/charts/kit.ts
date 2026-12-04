import type {
  ChartCircle,
  ChartMarkFill,
  ChartGrow,
  ChartLine,
  ChartLineKind,
  ChartClip,
  ChartFilterScene,
  ChartMark,
  ChartNode,
  ChartPath,
  ChartPattern,
  ChartScene,
  ChartText,
  ChartTextKind,
  ChartTip,
  ChartTone,
} from './scene';

export const MINUS = '−';

const trim = (s: string) => s.replace(/\.0+$/, '').replace(/(\.\d*?)0+$/, '$1');

/** 12.4k, 1.2M, −3.5k. */
export function fmtK(v: number, digits = 1): string {
  const a = Math.abs(v);
  const sign = v < 0 ? MINUS : '';
  if (a >= 1e6) return `${sign}${trim((a / 1e6).toFixed(digits))}M`;
  if (a >= 1e3) return `${sign}${trim((a / 1e3).toFixed(digits))}k`;
  return sign + trim(a.toFixed(a % 1 ? 1 : 0));
}
export const fmtInt = (v: number): string => Math.round(v).toLocaleString('en-US');
export const fmtPct = (v: number, digits = 0): string => `${trim(v.toFixed(digits))}%`;
export const fmtTrim = trim;

/** Approximate text width in px (no DOM, so charts lay out on the server too). */
export function measure(s: string, size = 11, weight = 400): number {
  let em = 0;
  for (const ch of s) {
    if (ch === ' ') em += 0.26;
    else if ('il.,:;|\'!'.includes(ch)) em += 0.27;
    else if ('mwMW%@'.includes(ch)) em += 0.86;
    else if (ch >= 'A' && ch <= 'Z') em += 0.64;
    else if (ch >= '0' && ch <= '9') em += 0.58;
    else em += 0.52;
  }
  return em * size * (weight >= 600 ? 1.05 : 1);
}

export function ellipsize(s: string, max: number, size = 12): string {
  if (measure(s, size) <= max) return s;
  let t = s;
  while (t.length > 1 && measure(`${t}…`, size) > max) t = t.slice(0, -1);
  return `${t}…`;
}

/** How many labels to skip so none overlap in a slot of `slot` px. */
export function thin(labels: readonly string[], slot: number, size = 11): number {
  const m = Math.max(...labels.map((s) => measure(s, size)));
  return Math.max(1, Math.ceil((m + 10) / slot));
}

export interface NiceTicks {
  lo: number;
  hi: number;
  t: number[];
  step: number;
}
/** Round axis ticks that cover [min, max]. */
export function niceTicks(min: number, max: number, n = 5): NiceTicks {
  const count = Math.max(2, n);
  const span = max - min || 1;
  const s0 = span / count;
  const mag = 10 ** Math.floor(Math.log10(s0));
  const er = s0 / mag;
  const step = (er >= 7.5 ? 10 : er >= 3.5 ? 5 : er >= 1.5 ? 2 : 1) * mag;
  const lo = Math.floor(min / step + 1e-9) * step;
  const hi = Math.ceil(max / step - 1e-9) * step;
  const t: number[] = [];
  for (let v = lo; v <= hi + step / 2; v += step) t.push(+v.toFixed(10));
  return { lo, hi, t, step };
}

const f2 = (n: number) => +n.toFixed(2);

/** Which corners round: t(op) b(ottom) l(eft) r(ight) a(ll) n(one). */
export function barPath(x0: number, y0: number, x1: number, y1: number, end: string, radius = 4): string {
  if (x1 < x0) [x0, x1] = [x1, x0];
  if (y1 < y0) [y0, y1] = [y1, y0];
  const w = x1 - x0;
  const h = y1 - y0;
  const r = Math.max(0, Math.min(radius, w / 2, h / 2));
  const has = (c: string) => end === 'a' || end.includes(c);
  const T = has('t');
  const B = has('b');
  const L = has('l');
  const R = has('r');
  const rtl = T || L ? r : 0;
  const rtr = T || R ? r : 0;
  const rbr = B || R ? r : 0;
  const rbl = B || L ? r : 0;
  return `M${f2(x0 + rtl)},${f2(y0)} L${f2(x1 - rtr)},${f2(y0)} Q${f2(x1)},${f2(y0)} ${f2(x1)},${f2(y0 + rtr)} L${f2(x1)},${f2(y1 - rbr)} Q${f2(x1)},${f2(y1)} ${f2(x1 - rbr)},${f2(y1)} L${f2(x0 + rbl)},${f2(y1)} Q${f2(x0)},${f2(y1)} ${f2(x0)},${f2(y1 - rbl)} L${f2(x0)},${f2(y0 + rtl)} Q${f2(x0)},${f2(y0)} ${f2(x0 + rtl)},${f2(y0)} Z`;
}

export interface TextOpts {
  anchor?: 'start' | 'middle' | 'end';
  kind?: ChartTextKind;
  strong?: boolean;
  tone?: ChartTone;
  series?: string;
  fade?: boolean;
  dl?: number;
  suffix?: string;
  halo?: boolean;
  rot?: number;
}
export interface BarOpts {
  r?: number;
  grow?: ChartGrow;
  dl?: number;
  series?: string;
  ring?: boolean;
}
export interface DotOpts {
  grow?: ChartGrow;
  dl?: number;
  series?: string;
  outline?: ChartTone;
  halo?: boolean;
  ring?: boolean;
}
export interface TickOpts {
  tw?: number;
  gap?: number;
  center?: boolean;
  dl?: (x: number, k: number) => number;
}

export interface VFrame {
  x0: number;
  x1: number;
  y: (v: number) => number;
  top: number;
  yb: number;
  k: NiceTicks;
  ph: number;
}
export interface HScale {
  x: (v: number) => number;
  k: NiceTicks;
}

/** Builds a scene: patterns, background, marks and foreground. */
export class ChartKit {
  readonly patterns: ChartPattern[] = [];
  readonly clips: ChartClip[] = [];
  pick: ChartScene['pick'];
  crosshair: ChartScene['crosshair'];
  columns: number | undefined;
  start: number | undefined;
  dim = false;
  brush: ChartScene['brush'];
  caption: string | undefined;
  filter: ChartFilterScene | undefined;
  nav: ChartScene['nav'];
  readonly bg: ChartNode[] = [];
  readonly fg: ChartNode[] = [];
  readonly marks: ChartMark[] = [];
  private seq = 0;

  constructor(
    readonly uid: string,
    readonly W: number,
    readonly H: number,
  ) {}

  scene(): ChartScene {
    return { w: this.W, h: this.H, patterns: this.patterns, clips: this.clips, bg: this.bg, marks: this.marks, fg: this.fg, pick: this.pick, crosshair: this.crosshair, columns: this.columns, start: this.start, dim: this.dim, brush: this.brush, caption: this.caption, filter: this.filter, nav: this.nav };
  }

  hatch(tone: ChartTone, gap = 5, w = 1.4, ground?: number, o: { op?: number; angle?: number } = {}): ChartMarkFill {
    const id = `${this.uid}-p${++this.seq}`;
    this.patterns.push({ id, kind: 'hatch', tone, gap, w, ground, op: o.op, angle: o.angle });
    return `p:${id}`;
  }
  tickPat(tone: ChartTone, tw = 2, gap = 2, o: { op?: number; ground?: number } = {}): ChartMarkFill {
    const id = `${this.uid}-p${++this.seq}`;
    this.patterns.push({ id, kind: 'tick', tone, gap, w: tw, op: o.op, ground: o.ground });
    return `p:${id}`;
  }
  dotPat(tone: ChartTone, gap = 5, r = 1.35, o: { op?: number; ground?: number } = {}): ChartMarkFill {
    const id = `${this.uid}-p${++this.seq}`;
    this.patterns.push({ id, kind: 'dot', tone, gap, w: r, op: o.op, ground: o.ground });
    return `p:${id}`;
  }
  clip(x: number, y: number, w: number, h: number): string {
    const id = `${this.uid}-c${++this.seq}`;
    this.clips.push({ id, x, y, w, h });
    return id;
  }

  /** A row of thin vertical ticks from x0 to x1; `tone` may vary along the row. */
  ticks(
    into: ChartNode[],
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    tone: ChartTone | ((x: number, k: number) => ChartTone),
    o: TickOpts & { series?: string; grow?: ChartGrow; fade?: boolean } = {},
  ): void {
    const tw = o.tw ?? 2;
    const gap = o.gap ?? 3;
    const span = x1 - x0;
    const n = Math.max(1, Math.floor((span + gap) / (tw + gap)));
    const real = n * tw + (n - 1) * gap;
    const st = o.center === false ? x0 : x0 + (span - real) / 2;
    const h = Math.max(0.5, y1 - y0);
    for (let k = 0; k < n; k++) {
      const x = st + k * (tw + gap);
      into.push({
        t: 'rect',
        x: f2(x),
        y: f2(y0),
        w: tw,
        h: f2(h),
        r: Math.min(1, tw / 2),
        fill: typeof tone === 'function' ? tone(x, k) : tone,
        series: o.series,
        grow: o.grow,
        fade: o.fade,
        dl: o.dl ? Math.round(o.dl(x, k)) : undefined,
      });
    }
  }

  text(into: ChartNode[], x: number, y: number, s: string, o: TextOpts = {}): ChartText {
    const n: ChartText = { t: 'text', x: f2(x), y: f2(y), s, anchor: o.anchor, kind: o.kind, strong: o.strong, tone: o.tone, series: o.series, fade: o.fade, dl: o.dl, suffix: o.suffix, halo: o.halo, rot: o.rot };
    into.push(n);
    return n;
  }

  line(into: ChartNode[], x1: number, y1: number, x2: number, y2: number, kind: ChartLineKind, o: Partial<ChartLine> = {}): ChartLine {
    const n: ChartLine = { t: 'line', x1: f2(x1), y1: f2(y1), x2: f2(x2), y2: f2(y2), kind, ...o };
    into.push(n);
    return n;
  }

  hgrid(x1: number, x2: number, y: number, base = false): void {
    const yy = Math.round(y) + 0.5;
    this.line(this.bg, x1, yy, x2, yy, base ? 'base' : 'grid');
  }

  mark(series: string, tip: ChartTip, hit?: [number, number, number, number]): ChartMark {
    const m: ChartMark = { series, tip, nodes: [], hit: hit ? [f2(hit[0]), f2(hit[1]), Math.max(0, f2(hit[2])), Math.max(0, f2(hit[3]))] : undefined };
    this.marks.push(m);
    return m;
  }

  bar(into: ChartNode[], x0: number, y0: number, x1: number, y1: number, end: string, fill: ChartMarkFill, o: BarOpts = {}): ChartPath {
    const n: ChartPath = { t: 'path', d: barPath(x0, y0, x1, y1, end, o.r), fill, grow: o.grow, dl: o.dl, series: o.series, ring: o.ring };
    into.push(n);
    return n;
  }

  circle(into: ChartNode[], cx: number, cy: number, r: number, fill: ChartMarkFill, o: DotOpts = {}): ChartCircle {
    const n: ChartCircle = { t: 'circle', cx: f2(cx), cy: f2(cy), r, fill, grow: o.grow, dl: o.dl, series: o.series, outline: o.outline, halo: o.halo, ring: o.ring };
    into.push(n);
    return n;
  }

  /** Vertical value axis with horizontal gridlines. */
  vframe(o: { max: number; min?: number; fmt: (v: number) => string; top?: number; bottom?: number; right?: number; n?: number; ticks?: NiceTicks; bare?: boolean }): VFrame {
    const top = o.top ?? 10;
    const bottom = o.bottom ?? 26;
    const ph = this.H - top - bottom;
    const k = o.ticks ?? niceTicks(o.min ?? 0, o.max, o.n ?? Math.max(3, Math.round(ph / 56)));
    const labs = k.t.map(o.fmt);
    const gut = o.bare ? 0 : Math.ceil(Math.max(...labs.map((s) => measure(s)))) + 14;
    const x0 = gut;
    const x1 = this.W - (o.right ?? 0);
    const y = (v: number) => top + ((k.hi - v) / (k.hi - k.lo)) * ph;
    k.t.forEach((v, i) => {
      if (o.bare && v !== 0) return;
      this.hgrid(x0, x1, y(v), v === 0);
      if (!o.bare) this.text(this.bg, gut - 10, Math.round(y(v)) + 4, labs[i]!, { anchor: 'end' });
    });
    const zero = Math.max(k.lo, Math.min(0, k.hi));
    return { x0, x1, y, top, yb: y(zero), k, ph };
  }

  /** Horizontal value axis: tick labels along the bottom, zero baseline only. */
  hscale(x0: number, x1: number, min: number, max: number, fmt: (v: number) => string, yTop: number, yBot: number, o: { ticks?: NiceTicks; noBase?: boolean } = {}): HScale {
    const k = o.ticks ?? niceTicks(min, max, Math.max(2, Math.round((x1 - x0) / 80)));
    const x = (v: number) => x0 + ((v - k.lo) / (k.hi - k.lo)) * (x1 - x0);
    const labs = k.t.map(fmt);
    const mw = Math.max(...labs.map((s) => measure(s))) + 18;
    const span = (x1 - x0) / (k.t.length - 1);
    const st = Math.max(1, Math.ceil(mw / span));
    k.t.forEach((v, i) => {
      if (i % st) return;
      let a: 'start' | 'middle' | 'end' = 'middle';
      if (i === 0 && measure(labs[i]!) / 2 > x(v)) a = 'start';
      if (i === k.t.length - 1) a = x(v) + measure(labs[i]!) / 2 > this.W ? 'end' : 'middle';
      this.text(this.bg, x(v), yBot + 16, labs[i]!, { anchor: a });
    });
    if (k.lo <= 0 && k.hi >= 0 && !o.noBase) {
      const xx = Math.round(x(0)) + 0.5;
      this.line(this.bg, xx, yTop, xx, yBot, 'base');
    }
    return { x, k };
  }

  /** Latest / focused point: value label, dotted drop line, halo dot. */
  callout(x: number, yTop: number, yPt: number, big: string, small: string | null, o: { dl?: number; half?: number; noDot?: boolean; series?: string } = {}): void {
    const children: ChartNode[] = [];
    const bw = Math.max(measure(big, 13, 600), small ? measure(small, 11) : 0) / 2;
    let a: 'start' | 'middle' | 'end' = 'middle';
    let tx = x;
    if (x + bw > this.W) {
      a = 'end';
      tx = Math.min(this.W, x + (o.half ?? 0));
    } else if (x - bw < 0) {
      a = 'start';
      tx = Math.max(0, x - (o.half ?? 0));
    }
    this.text(children, tx, yTop, big, { anchor: a, kind: 'vlab' });
    if (small) this.text(children, tx, yTop + 14, small, { anchor: a });
    const y1 = yTop + (small ? 20 : 6);
    if (yPt - 8 > y1) this.line(children, x, y1, x, yPt - 8, 'dropAcc');
    if (!o.noDot) {
      this.circle(children, x, yPt, 6, 'acc', { halo: true });
      this.circle(children, x, yPt, 3, 'acc');
    }
    this.fg.push({ t: 'g', children, fade: true, dl: o.dl ?? 700, series: o.series });
  }

  /**
   * A dotted reference rule (an average, a limit, a target) across [x1, x2] at
   * height y, with its label above the right end.
   */
  rule(y: number, x1: number, x2: number, label: string, o: { series?: string; dl?: number; into?: ChartNode[] } = {}): void {
    const into = o.into ?? this.fg;
    const children: ChartNode[] = [];
    const yy = Math.round(y) + 0.5;
    this.line(children, x1, yy, x2, yy, 'ref', { stroke: 'ink', sw: 1.25 });
    this.text(children, x2, yy - 6, label, { anchor: 'end', halo: true });
    into.push({ t: 'g', children, fade: true, dl: o.dl ?? 600, series: o.series });
  }

  /** Labels along the bottom, thinned so none overlap and none leave the plot. */
  xLabels(items: { x: number; s: string }[], y: number, width = this.W): void {
    const ws = items.map((it) => measure(it.s));
    for (let step = 1; step <= items.length; step++) {
      const kept = items.map((_, i) => i).filter((i) => i % step === 0);
      let ok = true;
      for (let a = 1; a < kept.length; a++) {
        const i = kept[a - 1]!;
        const j = kept[a]!;
        if (items[j]!.x - ws[j]! / 2 - (items[i]!.x + ws[i]! / 2) < 14) {
          ok = false;
          break;
        }
      }
      if (!ok) continue;
      kept.forEach((i) => {
        let x = items[i]!.x;
        let anchor: 'start' | 'middle' | 'end' = 'middle';
        if (x - ws[i]! / 2 < 0) {
          x = 0;
          anchor = 'start';
        } else if (x + ws[i]! / 2 > width) {
          x = width;
          anchor = 'end';
        }
        this.text(this.bg, x, y, items[i]!.s, { anchor });
      });
      return;
    }
  }

  /** The live point of a series: halo dot, value label and dotted drop lines. */
  latest(px: number, py: number, o: { base?: number; up?: number; label?: string; sub?: string; anchor?: 'start' | 'middle' | 'end'; lx?: number; ly?: number; tone?: ChartTone; drop?: boolean; dl?: number; series?: string } = {}): void {
    const children: ChartNode[] = [];
    const tone = o.tone ?? 'acc';
    if (o.drop !== false) {
      if (o.base != null && o.base - py > 10) this.line(children, px, py + 7, px, o.base, 'dropAcc', o.tone ? { stroke: o.tone } : {});
      if (o.up != null && py - o.up > 12) this.line(children, px, o.up, px, py - 7, 'dropAcc');
    }
    this.circle(children, px, py, 6, tone, { halo: true });
    this.circle(children, px, py, 3, tone);
    if (o.label) {
      const anchor = o.anchor ?? 'end';
      const lx = o.lx ?? px + (anchor === 'end' ? -10 : anchor === 'start' ? 10 : 0);
      const ly = o.ly ?? py - 12;
      this.text(children, lx, ly, o.label, { anchor, kind: 'vl', strong: true, halo: true });
      if (o.sub) this.text(children, lx, ly + 14, o.sub, { anchor, halo: true });
    }
    this.fg.push({ t: 'g', children, fade: true, dl: o.dl ?? 750, series: o.series });
  }
}
