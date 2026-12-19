/**
 * Chart pieces: the shared parts every scene is made of.
 *
 * Scene builders call `kit.piece.<name>(…)` instead of writing rect, path,
 * circle or text literals, so every chart shares one look (tokens through
 * `constants.ts`) and one state vocabulary.
 *
 *   kit.piece.bar(into, x0, y0, x1, y1, o?)          Bar        role fill | track | ghost | segment
 *   kit.piece.point(into, cx, cy, o?)                Point      kind solid | hollow | ring, size xs..lg
 *   kit.piece.seriesLine(into, d, o?)                SeriesLine line (+ area, forecast dash, draw-in)
 *   kit.piece.rule(into, o)                          RuleLine   grid | base | average | target | limit | forecast | drop | track | link
 *   kit.piece.fillPath(into, d, o)                   FillPath   a filled shape with no stroke (area, marker, arrowhead)
 *   kit.piece.disc(into, cx, cy, r, fill, o?)        Disc       a circle whose radius is data or layout
 *   kit.piece.valueLabel(into, x, y, s, o?)          ValueLabel size tick | label | big, optional knockout, rot
 *   kit.piece.axisLabel(into, x, y, s, o?)           AxisLabel  tick | cat | ttl, optional suffix, strong, rot
 *   kit.piece.badge(into, x, y, label, o?)           Badge      soft pill from the Badge tokens (returns its box)
 *   kit.piece.band(into, x0, y0, x1, y1, o?)         Band       tinted or textured range
 *   kit.piece.texture(name, tone, o?)                Texture    one registry of hatch | tick | dot fills
 *   kit.piece.hoverColumn(series, tip, x, y, w, h)   HoverColumn a mark whose hit area is a column (optional wash)
 *   kit.piece.crosshair(top, bottom)                 Crosshair  the vertical guide of the active mark
 *
 * State vocabulary (`state` on every piece): default, hover, focus, selected,
 * dimmed, projected (outlined with the shared hatch), over (warm tone).
 * hover / focus / selected / dimmed become classes of the chart sheet (`stHover`,
 * `stFocus`, `stSelected`, `stDimmed`); projected and over change the piece
 * itself (hatch fill plus outline, orange tone).
 */
import type { ChartKit } from './kit';
import {
  BADGE,
  DASH,
  DOT,
  OPACITY,
  PATTERN,
  PATTERN_LOOK,
  RADIUS,
  STROKE,
  TEXT_SIZE,
  type ChartBadgeTone,
  type ChartDotSize,
  type ChartRadius,
  type ChartStroke,
  type PatternLook,
} from './constants';
import { measure } from './text';
import { placeRuleLabel, type LabelBox } from './sceneLabels';
import type {
  ChartCircle,
  ChartGrow,
  ChartLine,
  ChartMark,
  ChartMarkFill,
  ChartNode,
  ChartPath,
  ChartRect,
  ChartState,
  ChartText,
  ChartTip,
  ChartTone,
} from './scene';

const f2 = (n: number) => +n.toFixed(2);

/** A step of the opacity ladder (`OPACITY`, token group `chart.canvas.opacity`). */
export type ChartOpacity = keyof typeof OPACITY;

export interface PieceBase {
  /** Legend series the piece belongs to. */
  series?: string | undefined;
  state?: ChartState | undefined;
  /** Draw-in delay, ms (see `stagger`). */
  dl?: number | undefined;
  grow?: ChartGrow | undefined;
  fade?: boolean | undefined;
}

export type BarRole = 'fill' | 'track' | 'ghost' | 'segment';
export interface BarPiece extends PieceBase {
  tone?: ChartTone | undefined;
  /** `fill` (default) the series colour; `track` the empty part; `ghost` a faint fill; `segment` a fill with a card-coloured separation ring. */
  role?: BarRole | undefined;
  /** Corners that round: t b l r, a (all, default) or n (none). */
  end?: string | undefined;
  /** A token step of the radius ladder (default `sm`). */
  radius?: ChartRadius | undefined;
  /** Overrides the role's fill (a pattern from `texture()`). */
  fill?: ChartMarkFill | undefined;
  /** A step of the opacity ladder for the fill (a `ghost` is `areaStrong`). */
  fillOpacity?: ChartOpacity | undefined;
}

export interface FillPathPiece extends PieceBase {
  fill: ChartMarkFill;
  /** A step of the opacity ladder (omit for a solid fill or a pattern). */
  opacity?: ChartOpacity | undefined;
}

export interface DiscPiece extends PieceBase {
  outline?: ChartTone | undefined;
  /** A data-driven opacity (a ramp step), not a ladder step. */
  fillOpacity?: number | undefined;
  /** Card-coloured separation ring. */
  ring?: boolean | undefined;
  /** The outline is the hairline (`stroke.hair`), not the mark stroke. */
  hair?: boolean | undefined;
}

export type PointKind = 'solid' | 'hollow' | 'ring';
export interface PointPiece extends PieceBase {
  tone?: ChartTone | undefined;
  /** `solid` (default); `hollow` card fill + tone outline; `ring` solid with a card-coloured separation ring. */
  kind?: PointKind | undefined;
  size?: ChartDotSize | undefined;
}

export interface SeriesLinePiece extends PieceBase {
  tone?: ChartTone | undefined;
  /** A step of the stroke ladder (default `line`). */
  width?: ChartStroke | undefined;
  /** Path of the area under the line. */
  area?: string | undefined;
  areaFill?: ChartMarkFill | undefined;
  areaOpacity?: number | undefined;
  /** The projected part of a series: the one dash, no draw-in. */
  forecast?: boolean | undefined;
  /** Draw the line in (default true, false for a forecast). */
  draw?: boolean | undefined;
  /** Own dash (a series differentiator); a forecast uses the token dash. */
  dash?: string | undefined;
  clip?: string | undefined;
}

/** `track` a dotted guide behind a row; `link` a solid connection whose width is data. */
export type RuleKind = 'grid' | 'base' | 'average' | 'target' | 'limit' | 'forecast' | 'drop' | 'track' | 'link';
export interface RulePiece extends PieceBase {
  kind: RuleKind;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  tone?: ChartTone | undefined;
  /** Stroke width from data (a `link` weighted by its value); defaults to the ladder step of the kind. */
  sw?: number | undefined;
  /** Text above the right end (average, target, limit). */
  label?: string | undefined;
  /** Draw the label as a soft badge instead of plain text. */
  badge?: ChartBadgeTone | undefined;
  /** Boxes the label must keep clear of (the data line, the bars, a value card): it takes the first free spot along the rule. */
  avoid?: readonly LabelBox[] | undefined;
  /** The rule's value, after `label`: kept whole while a long `label` is cut to find a free spot. */
  value?: string | undefined;
}

export interface ValueLabelPiece extends PieceBase {
  /** `label` 14px semi-bold (default), `tick` 12px semi-bold, `big` the 24px centre number of a ring. */
  size?: 'label' | 'tick' | 'big' | undefined;
  /** Rotation in degrees about the anchor (a label along a sector). */
  rot?: number | undefined;
  anchor?: 'start' | 'middle' | 'end' | undefined;
  tone?: ChartTone | undefined;
  /** A card-coloured knockout outline so the text stays legible over marks and lines. */
  halo?: boolean | undefined;
  suffix?: string | undefined;
  strong?: boolean | undefined;
  title?: string | undefined;
}

export interface AxisLabelPiece extends PieceBase {
  kind?: 'tick' | 'cat' | 'ttl' | undefined;
  anchor?: 'start' | 'middle' | 'end' | undefined;
  tone?: ChartTone | undefined;
  rot?: number | undefined;
  halo?: boolean | undefined;
  /** A second, muted run after the text (a value after a name). */
  suffix?: string | undefined;
  /** Semi-bold (a lead row, the end label of a line). */
  strong?: boolean | undefined;
  /** Full text of a label cut with an ellipsis. */
  title?: string | undefined;
}

export interface BadgePiece extends PieceBase {
  tone?: ChartBadgeTone | undefined;
  /** Which end of the badge sits at `x` (default `middle`). */
  anchor?: 'start' | 'middle' | 'end' | undefined;
  /** The trend glyph of the shared change pill (TrendIcon): an arrow up or down before the label. */
  trend?: 'up' | 'down' | undefined;
}
export interface BadgeBox {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  w: number;
  h: number;
}

export interface BandPiece extends PieceBase {
  tone?: ChartTone | undefined;
  /** `solid` a faint tint, or a texture. */
  texture?: 'solid' | 'hatch' | 'tick' | 'dot' | undefined;
  /** Strength, ground and geometry of a textured band. */
  ink?: TextureOpts | undefined;
  radius?: ChartRadius | undefined;
  label?: string | undefined;
}

export type TextureName = 'hatch' | 'tick' | 'dot';
export type TextureStrength = 'wash' | 'faint' | 'soft' | 'strong' | 'full';
export interface TextureOpts {
  /** Ink opacity step (default `strong`). */
  strength?: TextureStrength | undefined;
  /** A faint ground behind the pattern (default true). */
  ground?: boolean | undefined;
  /** Geometry preset (default: the scene pattern of `PATTERN`). */
  look?: PatternLook | undefined;
  /** Hatch angle in degrees. */
  angle?: number | undefined;
  /** Own cell size (hatch, dot) or gap (tick). */
  gap?: number | undefined;
  /** Own line width (hatch), tick width or dot radius. */
  w?: number | undefined;
}

const INK = { wash: OPACITY.inkWash, faint: OPACITY.inkFaint, soft: OPACITY.inkSoft, strong: OPACITY.inkStrong, full: OPACITY.inkFull } as const;

/** The pieces of one scene (see the file header). Reached as `kit.piece`. */
export class ChartPieces {
  private readonly memo = new Map<string, ChartMarkFill>();

  constructor(private readonly k: ChartKit) {}

  /** A hatch, tick or dot fill: one registry, one id per distinct pattern. */
  texture(name: TextureName, tone: ChartTone, o: TextureOpts = {}): ChartMarkFill {
    const op = INK[o.strength ?? 'strong'];
    const ground = o.ground === false ? undefined : OPACITY.ground;
    const key = `${name}|${tone}|${o.look ?? ''}|${o.gap ?? ''}|${o.w ?? ''}|${op}|${ground ?? ''}|${o.angle ?? ''}`;
    const geo = o.look ? PATTERN_LOOK[o.look] : { hatch: { gap: PATTERN.hatch.gap, width: PATTERN.hatch.width }, tick: PATTERN.tick, dot: PATTERN.dot };
    const hit = this.memo.get(key);
    if (hit) return hit;
    const fill =
      name === 'hatch'
        ? this.k.hatch(tone, o.gap ?? geo.hatch.gap, o.w ?? geo.hatch.width, ground, { op, angle: o.angle ?? PATTERN.hatch.angle })
        : name === 'tick'
          ? this.k.tickPat(tone, o.w ?? geo.tick.width, o.gap ?? geo.tick.gap, { op, ground })
          : this.k.dotPat(tone, o.gap ?? geo.dot.gap, o.w ?? geo.dot.radius, { op, ground });
    this.memo.set(key, fill);
    return fill;
  }

  /** A bar (column, row, track, ghost or segment) with a radius from the token ladder. */
  bar(into: ChartNode[], x0: number, y0: number, x1: number, y1: number, o: BarPiece = {}): ChartPath {
    const role = o.role ?? 'fill';
    let tone = o.tone ?? 'acc';
    if (o.state === 'over') tone = 'orange';
    let fill: ChartMarkFill = o.fill ?? (role === 'track' ? 't1' : tone);
    let outline: ChartTone | undefined;
    if (o.state === 'projected') {
      fill = o.fill ?? this.texture('hatch', tone);
      outline = tone;
    }
    const n = this.k.bar(into, x0, y0, x1, y1, o.end ?? 'a', fill, {
      r: RADIUS[o.radius ?? 'sm'],
      grow: o.grow,
      dl: o.dl,
      series: o.series,
      ring: role === 'segment',
    });
    const op = o.fillOpacity ?? (role === 'ghost' ? 'areaStrong' : undefined);
    if (op) n.fillOpacity = OPACITY[op];
    if (outline) n.outline = outline;
    if (o.state && o.state !== 'default') n.state = o.state;
    n.fade = o.fade;
    return n;
  }

  /** A filled shape with no stroke: the area under or between lines, a marker, an arrowhead. */
  fillPath(into: ChartNode[], d: string, o: FillPathPiece): ChartPath {
    const n: ChartPath = { t: 'path', d, fill: o.state === 'over' ? 'orange' : o.fill, fillOpacity: o.opacity ? OPACITY[o.opacity] : undefined, grow: o.grow, fade: o.fade, dl: o.dl, series: o.series };
    if (o.state && o.state !== 'default') n.state = o.state;
    into.push(n);
    return n;
  }

  /** A circle whose radius is data or layout (a bubble, a map dot, a node). Fixed-size dots are `point`. */
  disc(into: ChartNode[], cx: number, cy: number, r: number, fill: ChartMarkFill, o: DiscPiece = {}): ChartCircle {
    const n = this.k.circle(into, cx, cy, r, fill, { outline: o.outline, ring: o.ring, grow: o.grow, dl: o.dl, series: o.series });
    if (o.fade) n.fade = true;
    if (o.fillOpacity != null) n.fillOpacity = o.fillOpacity;
    if (o.hair) n.hair = true;
    if (o.state && o.state !== 'default') n.state = o.state;
    return n;
  }

  /** A data point. */
  point(into: ChartNode[], cx: number, cy: number, o: PointPiece = {}): ChartCircle {
    const tone = o.state === 'over' ? 'orange' : (o.tone ?? 'acc');
    const kind = o.kind ?? (o.state === 'projected' ? 'hollow' : 'solid');
    const r = DOT[o.size ?? 'md'];
    const n =
      kind === 'hollow'
        ? this.k.circle(into, cx, cy, r, 'card', { outline: tone, grow: o.grow, dl: o.dl, series: o.series })
        : this.k.circle(into, cx, cy, r, tone, { ring: kind === 'ring', grow: o.grow, dl: o.dl, series: o.series });
    if (o.state && o.state !== 'default') n.state = o.state;
    n.fade = o.fade;
    return n;
  }

  /** A series line, with the area under it and the forecast dash. */
  seriesLine(into: ChartNode[], d: string, o: SeriesLinePiece = {}): { line: ChartPath; area?: ChartPath } {
    const tone = o.state === 'over' ? 'orange' : (o.tone ?? 'acc');
    const out: { line: ChartPath; area?: ChartPath } = { line: undefined as unknown as ChartPath };
    if (o.area) {
      const area: ChartPath = {
        t: 'path',
        d: o.area,
        fill: o.areaFill ?? tone,
        fillOpacity: o.areaFill ? undefined : (o.areaOpacity ?? OPACITY.area),
        grow: o.grow,
        fade: o.fade,
        dl: o.dl,
        series: o.series,
      };
      into.push(area);
      out.area = area;
    }
    const line: ChartPath = {
      t: 'path',
      d,
      stroke: tone,
      sw: STROKE[o.width ?? 'line'],
      draw: o.draw ?? !o.forecast,
      dash: o.forecast ? DASH : o.dash,
      clip: o.clip,
      series: o.series,
      dl: o.dl,
      fade: o.fade,
    };
    if (o.state && o.state !== 'default') line.state = o.state;
    into.push(line);
    out.line = line;
    return out;
  }

  /** A rule: solid hairline (`grid`, `base`, `drop` leaders, `link`, `track`) or a dotted line that means something (average, target, limit, the forecast split). */
  rule(into: ChartNode[], o: RulePiece): ChartNode {
    const solid = o.kind === 'grid' || o.kind === 'base';
    const guide = o.kind === 'track' || o.kind === 'link';
    const mean = !solid && !guide;
    const kind: ChartLine['kind'] = o.kind === 'grid' ? 'grid' : o.kind === 'base' ? 'base' : o.kind === 'track' ? 'track' : o.kind === 'link' ? 'plain' : o.kind === 'forecast' ? 'ref' : o.kind === 'drop' ? (o.tone && o.tone !== 'ink' ? 'dropAcc' : 'drop') : 'ref';
    const tone = o.tone ?? (o.kind === 'drop' || o.kind === 'forecast' || solid || guide ? undefined : 'ink');
    const line: ChartLine = { t: 'line', x1: f2(o.x1), y1: f2(o.y1), x2: f2(o.x2), y2: f2(o.y2), kind, series: o.series };
    if (tone) line.stroke = tone;
    if (mean) line.sw = o.kind === 'forecast' || o.kind === 'target' ? STROKE.hair : STROKE.mark;
    if (o.sw != null) line.sw = o.sw;
    if (o.state && o.state !== 'default') line.state = o.state;
    if (!o.label) {
      line.fade = o.fade;
      line.dl = o.dl;
      into.push(line);
      return line;
    }
    const children: ChartNode[] = [line];
    const full = o.value ? `${o.label} ${o.value}` : o.label;
    if (o.badge) this.badge(children, o.x2, o.y1 - BADGE.height / 2 - 2, full, { tone: o.badge, anchor: 'end' });
    else if (o.avoid && o.y1 === o.y2) {
      const fit = placeRuleLabel(o.y1, o.x1, o.x2, o.label, o.value ?? '', o.avoid);
      this.k.text(children, fit.spot.x, fit.spot.y, fit.s, { anchor: fit.spot.anchor, halo: true, title: fit.title });
    } else this.k.text(children, o.x2, o.y1 - 6, full, { anchor: 'end', halo: true });
    const g: ChartNode = { t: 'g', children, fade: true, dl: o.dl, series: o.series };
    into.push(g);
    return g;
  }

  /** A value on or beside a mark. */
  valueLabel(into: ChartNode[], x: number, y: number, s: string, o: ValueLabelPiece = {}): ChartText {
    const n = this.k.text(into, x, y, s, {
      anchor: o.anchor,
      kind: o.size === 'big' ? 'big' : (o.size ?? 'label') === 'label' ? 'vlab' : 'vl',
      strong: o.strong ?? (o.size === 'tick' ? true : undefined),
      tone: o.tone,
      halo: o.halo,
      suffix: o.suffix,
      rot: o.rot,
      title: o.title,
      series: o.series,
      dl: o.dl,
      fade: o.fade,
    });
    if (o.state && o.state !== 'default') n.state = o.state;
    return n;
  }

  /** A tick, category or title label of an axis. */
  axisLabel(into: ChartNode[], x: number, y: number, s: string, o: AxisLabelPiece = {}): ChartText {
    const n = this.k.text(into, x, y, s, { anchor: o.anchor, kind: o.kind ?? 'tick', tone: o.tone, rot: o.rot, halo: o.halo, suffix: o.suffix, strong: o.strong, title: o.title, series: o.series, dl: o.dl, fade: o.fade });
    if (o.state && o.state !== 'default') n.state = o.state;
    return n;
  }

  /**
   * A soft pill (Badge tokens: surface + text of the tone, radius full, no dot)
   * centred on `y`. Returns its box so a builder can keep clear of it.
   */
  badge(into: ChartNode[], x: number, y: number, label: string, o: BadgePiece = {}): BadgeBox {
    const glyph = o.trend ? BADGE.glyph + BADGE.gap : 0;
    const w = Math.ceil(measure(label, BADGE.fontSize, 500)) + glyph + BADGE.paddingInline * 2;
    const h = BADGE.height;
    const anchor = o.anchor ?? 'middle';
    const x0 = anchor === 'start' ? x : anchor === 'end' ? x - w : x - w / 2;
    const y0 = y - h / 2;
    const tone = o.tone ?? 'neutral';
    const children: ChartNode[] = [];
    const rect: ChartRect = { t: 'rect', x: f2(x0), y: f2(y0), w, h, r: h / 2, fill: 'none', badge: tone };
    const text = this.k.text(children, x0 + w / 2 + glyph / 2, y + TEXT_SIZE.tick / 3, label, { anchor: 'middle', kind: 'ttl' });
    text.badge = tone;
    if (o.trend) {
      // the Badge's own trend glyph: a zig-zag with an arrowhead, rising or falling
      const gx = x0 + BADGE.paddingInline;
      const s = BADGE.glyph;
      const up = o.trend === 'up';
      // heights run from the glyph's bottom: a rise climbs to the right, a fall is its mirror
      const py = (v: number) => f2(y + (up ? s / 2 - v : v - s / 2));
      const px = (v: number) => f2(gx + v);
      const d = `M${px(0)},${py(s * 0.15)}L${px(s * 0.38)},${py(s * 0.55)}L${px(s * 0.62)},${py(s * 0.35)}L${px(s)},${py(s * 0.8)}M${px(s * 0.65)},${py(s * 0.8)}L${px(s)},${py(s * 0.8)}L${px(s)},${py(s * 0.45)}`;
      children.push({ t: 'path', d, badge: tone, sw: 1.5 });
    }
    children.unshift(rect);
    const g: ChartNode = { t: 'g', children, fade: o.fade ?? true, dl: o.dl, series: o.series };
    into.push(g);
    return { x0, x1: x0 + w, y0, y1: y0 + h, w, h };
  }

  /** A tinted or textured range (a normal band, a forecast window). */
  band(into: ChartNode[], x0: number, y0: number, x1: number, y1: number, o: BandPiece = {}): ChartRect {
    const tone = o.tone ?? 't3';
    const tex = o.texture ?? 'solid';
    const fill = tex === 'solid' ? tone : this.texture(tex, tone, o.ink);
    const n: ChartRect = { t: 'rect', x: f2(Math.min(x0, x1)), y: f2(Math.min(y0, y1)), w: f2(Math.abs(x1 - x0)), h: f2(Math.abs(y1 - y0)), r: o.radius ? RADIUS[o.radius] : undefined, fill, fillOpacity: tex === 'solid' ? OPACITY.areaStrong : undefined, series: o.series, fade: o.fade ?? true, dl: o.dl };
    if (o.state && o.state !== 'default') n.state = o.state;
    into.push(n);
    if (o.label) this.k.text(into, Math.min(x0, x1) + 6, Math.min(y0, y1) + 14, o.label, { halo: true, series: o.series });
    return n;
  }

  /** A mark whose pointer target is a column; `wash` paints the hover wash while it is active. */
  hoverColumn(series: string, tip: ChartTip, x: number, y: number, w: number, h: number, o: { wash?: boolean } = {}): ChartMark {
    const m = this.k.mark(series, tip, [x, y, w, h]);
    if (o.wash) m.wash = true;
    return m;
  }

  /** The vertical guide the active mark draws (with its dots). */
  crosshair(top: number, bottom: number): void {
    this.k.crosshair = { top, bottom };
  }
}
