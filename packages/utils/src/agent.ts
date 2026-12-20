/**
 * Shared maths for the agent parts (AiMark `appearance="star"`, StatusIcon,
 * BranchRail, TimeTrack) and the agent blocks. React and Vue import the same
 * functions, so both draw the same shapes.
 */

export interface AgentPoint {
  x: number;
  y: number;
}

/**
 * A five-point star with rounded tips and inner corners, as an SVG path.
 * `R` is the tip radius, `r` the inner radius, `rt` and `ri` how far each
 * corner is cut back for its rounding.
 */
function roundedStarPath(cx: number, cy: number, R: number, r: number, rt: number, ri: number): string {
  const pts: Array<[number, number, number]> = [];
  for (let i = 0; i < 10; i++) {
    const a = ((-90 + i * 36) * Math.PI) / 180;
    const rad = i % 2 ? r : R;
    pts.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad, i % 2 ? ri : rt]);
  }
  const f = (n: number) => n.toFixed(2);
  let d = '';
  pts.forEach((p, i) => {
    const prev = pts[(i + 9) % 10]!;
    const next = pts[(i + 1) % 10]!;
    const cut = (q: [number, number, number]): [number, number] => {
      const dx = q[0] - p[0];
      const dy = q[1] - p[1];
      const k = p[2] / Math.hypot(dx, dy);
      return [p[0] + dx * k, p[1] + dy * k];
    };
    const a = cut(prev);
    const b = cut(next);
    d += `${i ? 'L' : 'M'}${f(a[0])} ${f(a[1])}Q${f(p[0])} ${f(p[1])} ${f(b[0])} ${f(b[1])}`;
  });
  return `${d}Z`;
}

/** The Rising star's body: the Orvain star rising from the bottom of a 100×100 tile. */
export const RISING_STAR_BODY = /* @__PURE__ */ roundedStarPath(50, 72, 52, 34, 17, 10);
/** The Rising star's two eyes (centre x, y) in the 100×100 tile. */
export const RISING_STAR_EYES: ReadonlyArray<AgentPoint> = [
  { x: 42.5, y: 61 },
  { x: 60.5, y: 58 },
];
/** The "done" smile drawn over each eye: a small chevron, the logo's own stroke. */
export const RISING_STAR_SMILE = 'M-5.6 2.2L0 -3L5.6 2.2';

/**
 * A rounded rectangle traced clockwise from the middle of its top edge, so a
 * dash offset fills it from 12 o'clock. Pair with `pathLength="100"`.
 */
export function roundedRectPath(x: number, y: number, w: number, h: number, r: number): string {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  const cx = x + w / 2;
  const R = x + w;
  const B = y + h;
  return (
    `M${cx} ${y}H${R - rr}A${rr} ${rr} 0 0 1 ${R} ${y + rr}V${B - rr}A${rr} ${rr} 0 0 1 ${R - rr} ${B}` +
    `H${x + rr}A${rr} ${rr} 0 0 1 ${x} ${B - rr}V${y + rr}A${rr} ${rr} 0 0 1 ${x + rr} ${y}Z`
  );
}

/**
 * How a BranchRail link bends.
 * - `v`: down, across at the halfway line, down (a graph or a rail).
 * - `h`: across, down at the halfway line, across (from one column into another).
 * - `tree`: straight down from the parent, then across into the child.
 */
export type AgentLinkShape = 'v' | 'h' | 'tree';

/** An orthogonal path from `a` to `b` with rounded elbows of radius `r`. */
export function elbowPath(a: AgentPoint, b: AgentPoint, shape: AgentLinkShape, r = 10, turn?: number): string {
  const f = (n: number) => Math.round(n * 100) / 100;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const sx = Math.sign(dx) || 1;
  const sy = Math.sign(dy) || 1;
  if (shape === 'tree') {
    if (Math.abs(dx) < 0.5) return `M${f(a.x)} ${f(a.y)}V${f(b.y)}`;
    const k = Math.min(r, Math.abs(dx), Math.abs(dy));
    return `M${f(a.x)} ${f(a.y)}V${f(b.y - sy * k)}Q${f(a.x)} ${f(b.y)} ${f(a.x + sx * k)} ${f(b.y)}H${f(b.x)}`;
  }
  if (shape === 'h') {
    if (Math.abs(dy) < 0.5) return `M${f(a.x)} ${f(a.y)}H${f(b.x)}`;
    const mx = turn ?? a.x + dx / 2;
    const k = Math.min(r, Math.abs(mx - a.x), Math.abs(b.x - mx), Math.abs(dy) / 2);
    return (
      `M${f(a.x)} ${f(a.y)}H${f(mx - sx * k)}Q${f(mx)} ${f(a.y)} ${f(mx)} ${f(a.y + sy * k)}` +
      `V${f(b.y - sy * k)}Q${f(mx)} ${f(b.y)} ${f(mx + sx * k)} ${f(b.y)}H${f(b.x)}`
    );
  }
  if (Math.abs(dx) < 0.5) return `M${f(a.x)} ${f(a.y)}V${f(b.y)}`;
  const my = turn ?? a.y + dy / 2;
  const k = Math.min(r, Math.abs(dx) / 2, Math.abs(my - a.y), Math.abs(b.y - my));
  return (
    `M${f(a.x)} ${f(a.y)}V${f(my - sy * k)}Q${f(a.x)} ${f(my)} ${f(a.x + sx * k)} ${f(my)}` +
    `H${f(b.x - sx * k)}Q${f(b.x)} ${f(my)} ${f(b.x)} ${f(my + sy * k)}V${f(b.y)}`
  );
}

/** A tick step for an axis of `span` units that gives about `target` ticks: 1, 2, 5 × 10ⁿ, plus 15 and 30. */
export function niceTickStep(span: number, target = 4): number {
  if (!(span > 0)) return 1;
  const raw = span / Math.max(1, target);
  const pow = 10 ** Math.floor(Math.log10(raw));
  for (const m of [1, 1.5, 2, 3, 5, 10]) {
    if (raw <= m * pow) return m * pow;
  }
  return 10 * pow;
}

/** Tick positions from `from` to `to` (both included when they land on a step). */
export function axisTicks(from: number, to: number, step: number): number[] {
  const out: number[] = [];
  if (!(step > 0) || !(to > from)) return out;
  const first = Math.ceil(from / step - 1e-9) * step;
  for (let t = first; t <= to + 1e-9 && out.length < 200; t += step) out.push(Math.round(t * 1e6) / 1e6 + 0); // + 0: never -0
  return out;
}

/** `83` → `"1:23"`; `3725` → `"1:02:05"`. */
export function formatRunClock(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = String(s % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${r}` : `${m}:${r}`;
}

/** Money for an agent run: three decimals under a dollar, two above (`0.041` → `"$0.041"`, `3.672` → `"$3.67"`). */
export function formatCost(amount: number, currency = '$'): string {
  const a = Math.max(0, amount);
  return `${currency}${a.toFixed(a > 0 && a < 0.1 ? 3 : 2)}`;
}

/** `4200` → `"4.2k"`, `1250000` → `"1.3M"`. */
export function formatCompactCount(n: number): string {
  const a = Math.abs(n);
  if (a >= 1e6) return `${Math.round(n / 1e5) / 10}M`;
  if (a >= 1e3) return `${Math.round(n / 1e2) / 10}k`;
  return String(Math.round(n));
}

/** Where a task is. The last three are a finding's severity. */
export type AgentStatus =
  | 'pending'
  | 'running'
  | 'waiting'
  | 'done'
  | 'failed'
  | 'paused'
  | 'skipped'
  | 'critical'
  | 'warning'
  | 'note';

/** How StatusIcon draws one status in its 16×16 box. */
export interface AgentStatusGlyph {
  /** `disc`: a filled disc with a light glyph; `ring`: a 1.5px ring; `dashed`: a dashed ring; `spinner`: a track with a turning arc. */
  base: 'disc' | 'ring' | 'dashed' | 'spinner';
  /** Stroked glyph paths. */
  strokes: readonly string[];
  /** A filled dot (cx, cy, r), for "!" and "i". */
  dot?: readonly [number, number, number];
  /** The first stroke draws itself in (a check). */
  draw?: boolean;
}

const BANG = 'M8 4.7V8.4';
export const AGENT_STATUS_GLYPHS: Readonly<Record<AgentStatus, AgentStatusGlyph>> = {
  pending: { base: 'dashed', strokes: [] },
  running: { base: 'spinner', strokes: [] },
  waiting: { base: 'disc', strokes: [BANG], dot: [8, 11, 0.95] },
  done: { base: 'disc', strokes: ['M5.1 8.2L7.1 10.1L10.9 6.1'], draw: true },
  failed: { base: 'disc', strokes: ['M5.9 5.9L10.1 10.1M10.1 5.9L5.9 10.1'] },
  paused: { base: 'disc', strokes: ['M6.6 5.6V10.4M9.4 5.6V10.4'] },
  skipped: { base: 'disc', strokes: ['M5.6 8H10.4'] },
  critical: { base: 'disc', strokes: [BANG], dot: [8, 11, 0.95] },
  warning: { base: 'disc', strokes: [BANG], dot: [8, 11, 0.95] },
  note: { base: 'ring', strokes: ['M8 7.4V10.9'], dot: [8, 5.2, 0.85] },
};

/** The ease a counting figure uses (ease-out cubic). */
export function easeOutCubic(p: number): number {
  const x = Math.max(0, Math.min(1, p));
  return 1 - (1 - x) ** 3;
}

// ── BranchRail measuring (DOM) ──────────────────────────────────────────────

/** `rail`: a vertical line through the nodes (steps, checkpoints). `tree`: each
 *  node hangs off its parent (sub-agents, spans). `graph`: links bend down,
 *  across and down (tiers). `origin`: links leave one column and enter another.
 *  `course`: the rail on its side, a horizontal line through the nodes in
 *  order, branches peeling off below on an elbow (the run's shape at a glance). */
export type BranchRailLayout = 'rail' | 'tree' | 'graph' | 'origin' | 'course';
/** A link's look: `default` a neutral line, `muted` dashed and faint (planned),
 *  `active` the warm accent, `waiting` amber, `error` red and dashed, `done` solid,
 *  `reached` soft ink once work has passed along it, `skipped` dotted (the path
 *  not taken). */
export type BranchRailLinkState = 'default' | 'muted' | 'active' | 'waiting' | 'error' | 'done' | 'reached' | 'skipped';

export interface BranchRailLink {
  /** `data-rail-node` id of the start. */
  from: string;
  /** `data-rail-node` id of the end. */
  to: string;
  state?: BranchRailLinkState;
  /** How it bends. Default from the layout. */
  shape?: AgentLinkShape;
  /** A call is going out on the link: its line takes the accent (`active`) while it lasts, unless `state` already says more. */
  pulse?: boolean;
  /** Where the comet is, 0 to 1: the approved Agent graph comet rides the link
   *  and the line inks in behind it. Leave it out when nothing is travelling. */
  comet?: number;
  /** Joins the centres of the two nodes instead of their edges (ports on a canvas). */
  anchor?: 'edge' | 'center';
  /** Where the elbow turns, in px from the start (across for `v`, along for `h`).
   *  Default halfway. */
  turn?: number;
  /** Shifts the turn by this many px, so parallel links never share a line. */
  lane?: number;
  /** A short label on the line ("Over $500"), as a Tag. */
  label?: string;
  /** `hover` and `selected` darken the line, `dim` fades it (a wire picked on a canvas). */
  emphasis?: 'hover' | 'selected' | 'dim';
}

export interface BranchRailPath {
  key: string;
  d: string;
  state: BranchRailLinkState;
  pulse: boolean;
  /** The link's own ids, for interactive layers. */
  from: string;
  to: string;
  /** The comet's progress, when one rides the link. */
  comet?: number;
  label?: string;
  /** Where a label sits: on the turn of the elbow. */
  mid: AgentPoint;
}

const LAYOUT_SHAPE: Record<BranchRailLayout, AgentLinkShape> = { rail: 'v', tree: 'tree', graph: 'v', origin: 'h', course: 'h' };

/**
 * Measures the `[data-rail-node]` elements inside `root` and returns one path
 * per link, in `root`'s coordinates. With no `links`, a `rail` joins its nodes
 * in document order, and any node with `data-rail-parent="<id>"` hangs off that
 * node (a branch) instead of joining the line. With `reached`, the line is
 * solid up to that node and dotted (`muted`) beyond it.
 */
export function measureRailPaths(
  root: HTMLElement,
  layout: BranchRailLayout,
  links: readonly BranchRailLink[] | undefined,
  opts: { radius?: number; gap?: number; reached?: string | null | undefined } = {},
): BranchRailPath[] {
  const radius = opts.radius ?? 10;
  const gap = opts.gap ?? 4;
  const base = root.getBoundingClientRect();
  // A rail inside a zoomed canvas: measure in the rail's own (unscaled) units.
  const scale = root.offsetWidth > 0 && base.width > 0 ? base.width / root.offsetWidth : 1;
  type Box = { left: number; top: number; right: number; bottom: number; width: number; height: number };
  const nodes = new Map<string, Box>();
  const order: string[] = [];
  const parents: Array<[string, string]> = [];
  root.querySelectorAll<HTMLElement>('[data-rail-node]').forEach((el) => {
    if (el.closest('[data-rail-root]') !== root) return;
    // An empty id (a rail that only joins its nodes in order) gets its position.
    const id = el.dataset.railNode || `#${order.length + parents.length}`;
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) return;
    const left = (r.left - base.left) / scale;
    const top = (r.top - base.top) / scale;
    const width = r.width / scale;
    const height = r.height / scale;
    nodes.set(id, { left, top, right: left + width, bottom: top + height, width, height });
    const parent = el.dataset.railParent;
    if (parent) parents.push([parent, id]);
    else order.push(id);
  });
  const list: BranchRailLink[] = links ? [...links] : [];
  if (!links) {
    // reached: the line is drawn in up to that node, and only planned beyond it
    const until = opts.reached != null ? order.indexOf(opts.reached) : -2;
    if (layout === 'rail' || layout === 'course')
      for (let i = 1; i < order.length; i++)
        list.push({ from: order[i - 1]!, to: order[i]!, ...(until !== -2 && i > until ? { state: 'muted' as const } : {}) });
    for (const [from, to] of parents) list.push({ from, to, shape: 'tree' });
  }
  const out: BranchRailPath[] = [];
  for (const link of list) {
    const a = nodes.get(link.from);
    const b = nodes.get(link.to);
    if (!a || !b) continue;
    const shape = link.shape ?? LAYOUT_SHAPE[layout];
    let p: AgentPoint;
    let q: AgentPoint;
    if (link.anchor === 'center') {
      p = { x: a.left + a.width / 2, y: a.top + a.height / 2 };
      q = { x: b.left + b.width / 2, y: b.top + b.height / 2 };
    } else if (shape === 'h') {
      const forward = b.left >= a.right;
      p = { x: forward ? a.right + gap : a.left - gap, y: a.top + a.height / 2 };
      q = { x: forward ? b.left - gap : b.right + gap, y: b.top + b.height / 2 };
    } else if (shape === 'tree') {
      p = { x: a.left + a.width / 2, y: a.bottom + gap };
      q = { x: b.left - gap, y: b.top + b.height / 2 };
    } else {
      const down = b.top >= a.bottom;
      p = { x: a.left + a.width / 2, y: down ? a.bottom + gap : a.top - gap };
      q = { x: b.left + b.width / 2, y: down ? b.top - gap : b.bottom + gap };
    }
    const along = shape === 'h' ? 'x' : 'y';
    const start = shape === 'h' ? p.x : p.y;
    const turn =
      link.turn != null || link.lane != null
        ? start + (link.turn ?? ((shape === 'h' ? q.x : q.y) - start) / 2) + (link.lane ?? 0)
        : undefined;
    const t = turn ?? (start + (along === 'x' ? q.x : q.y)) / 2;
    const mid: AgentPoint =
      shape === 'tree'
        ? { x: p.x, y: q.y }
        : Math.abs(shape === 'h' ? q.y - p.y : q.x - p.x) < 0.5
          ? { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 }
          : shape === 'h'
            ? { x: t, y: (p.y + q.y) / 2 }
            : { x: (p.x + q.x) / 2, y: t };
    out.push({
      key: `${link.from}>${link.to}`,
      from: link.from,
      to: link.to,
      d: elbowPath(p, q, shape, radius, shape === 'tree' ? undefined : turn),
      state: link.pulse && (link.state ?? 'default') === 'default' ? 'active' : (link.state ?? 'default'),
      pulse: !!link.pulse,
      ...(link.comet != null ? { comet: link.comet } : {}),
      ...(link.label ? { label: link.label } : {}),
      mid,
    });
  }
  return out;
}

/**
 * Calls `update` whenever the rail may have moved: the root resizes, nodes are
 * added or changed, or anything inside is transitioning or animating (then once
 * per frame until it settles). Returns the cleanup.
 */
export function observeRail(root: HTMLElement, update: () => void): () => void {
  let raf = 0;
  let moving = 0;
  const schedule = () => {
    if (!raf) raf = requestAnimationFrame(frame);
  };
  const frame = () => {
    raf = 0;
    update();
    if (moving > 0) schedule();
  };
  const start = () => {
    moving++;
    schedule();
  };
  const end = () => {
    moving = Math.max(0, moving - 1);
    schedule();
  };
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(schedule) : null;
  ro?.observe(root);
  const mo = typeof MutationObserver !== 'undefined' ? new MutationObserver(schedule) : null;
  mo?.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-rail-node', 'data-rail-parent', 'class', 'data-state', 'data-status', 'data-open', 'style'] });
  root.addEventListener('transitionrun', start);
  root.addEventListener('transitionend', end);
  root.addEventListener('transitioncancel', end);
  root.addEventListener('animationstart', start);
  root.addEventListener('animationend', end);
  root.addEventListener('animationcancel', end);
  window.addEventListener('resize', schedule);
  // Never spin for ever on an animation that loops.
  const settle = window.setInterval(() => {
    moving = 0;
  }, 2000);
  schedule();
  return () => {
    cancelAnimationFrame(raf);
    ro?.disconnect();
    mo?.disconnect();
    root.removeEventListener('transitionrun', start);
    root.removeEventListener('transitionend', end);
    root.removeEventListener('transitioncancel', end);
    root.removeEventListener('animationstart', start);
    root.removeEventListener('animationend', end);
    root.removeEventListener('animationcancel', end);
    window.removeEventListener('resize', schedule);
    window.clearInterval(settle);
  };
}

// ── TimeTrack clock ─────────────────────────────────────────────────────────

/**
 * The span a TimeTrack shows, in seconds. `fixed`: `end - start` (at least
 * `minSpan`). `live`: long enough that `now` sits near 80% across, never
 * under `minSpan` nor over `maxSpan`.
 */
export function timeTrackSpan(o: {
  start: number;
  end?: number | undefined;
  now?: number | undefined;
  fit: 'fixed' | 'live';
  minSpan: number;
  maxSpan?: number | undefined;
}): number {
  const raw =
    o.fit === 'live' && o.now != null ? Math.max(o.minSpan, (o.now - o.start) / 0.8) : Math.max(o.minSpan, (o.end ?? o.start + o.minSpan) - o.start);
  return o.maxSpan != null ? Math.min(o.maxSpan, raw) : raw;
}

const TICK_STEPS = [1, 2, 5, 10, 15, 30, 60, 120, 300, 600, 900, 1800, 3600, 7200];

/** Hard cap on ticks, so a huge span cannot build an enormous array. */
export const MAX_TIME_TRACK_TICKS = 1000;

/** Nice tick times for a span: the smallest step from 1 s up that gives at most `most` ticks. */
export function timeTrackTicks(start: number, span: number, most = 6): number[] {
  const step = TICK_STEPS.find((s) => span / s <= most) ?? TICK_STEPS[TICK_STEPS.length - 1]!;
  const out: number[] = [];
  if (!Number.isFinite(start) || !Number.isFinite(span)) return out;
  for (
    let t = Math.ceil(start / step) * step;
    t <= start + span + 1e-6 && out.length < MAX_TIME_TRACK_TICKS;
    t += step
  )
    out.push(t);
  return out;
}

/** Writing assistant: words in a text (or several), as a reader counts them. */
export function writingWords(texts: readonly string[]): number {
  return texts.reduce((n, t) => n + (t.match(/\S+/g)?.length ?? 0), 0);
}

/** Writing assistant: seconds to read that many words (230 a minute), to the
 *  nearest 5, at least 5. */
export function writingReadSeconds(words: number): number {
  return Math.max(5, Math.round(((words / 230) * 60) / 5) * 5);
}

// ── BranchRail comet ────────────────────────────────────────────────────────

/** The approved Agent graph comet: four circles 5px apart, fading out behind. */
export const RAIL_COMET: ReadonlyArray<{ r: number; opacity: number }> = [
  { r: 3.6, opacity: 1 },
  { r: 3, opacity: 0.5 },
  { r: 2.4, opacity: 0.28 },
  { r: 1.8, opacity: 0.12 },
];

/**
 * Places the comet at `progress` (0 to 1, eased out) along `path`: one point
 * per circle, and the length the line has inked in behind it.
 */
function railCometAt(path: SVGPathElement, progress: number): { points: AgentPoint[]; length: number; total: number } {
  const total = path.getTotalLength();
  const at = total * easeOutCubic(Math.max(0, Math.min(1, progress)));
  const points = RAIL_COMET.map((_, i) => {
    const pt = path.getPointAtLength(Math.max(0, at - i * 5));
    return { x: pt.x, y: pt.y };
  });
  return { points, length: at, total };
}

/**
 * After a BranchRail draws: moves each comet to its place on its link, inks
 * the line in behind it, and places the children marked
 * `data-rail-anchor="from>to"` on their link. `data-rail-where` picks the
 * spot: `mid` (the turn, default), `source` or `target` (the link's own
 * stretch near either end), `half` (halfway along), or `comet` (riding just
 * above the comet, growing in as it leaves and docking as it arrives).
 */
export function placeRailAnchors(root: HTMLElement, svg: SVGSVGElement, paths: readonly BranchRailPath[]): void {
  const q = (key: string) => key.replace(/["\\]/g, '\\$&');
  const byKey = new Map(paths.map((p) => [p.key, p]));
  const pathEl = (key: string) => svg.querySelector<SVGPathElement>(`[data-rail-path="${q(key)}"]`);
  const heads = new Map<string, AgentPoint>();
  for (const p of paths) {
    if (p.comet == null) continue;
    const el = pathEl(p.key);
    if (!el || typeof el.getTotalLength !== 'function') continue;
    const { points, length, total } = railCometAt(el, p.comet);
    heads.set(p.key, points[0]!);
    svg.querySelectorAll<SVGCircleElement>(`[data-rail-comet="${q(p.key)}"]`).forEach((c, i) => {
      const pt = points[i]!;
      c.setAttribute('cx', pt.x.toFixed(1));
      c.setAttribute('cy', pt.y.toFixed(1));
      c.style.opacity = length - i * 5 < 0 ? '0' : String(RAIL_COMET[i]!.opacity);
    });
    const ink = svg.querySelector<SVGPathElement>(`[data-rail-ink="${q(p.key)}"]`);
    if (ink) ink.style.strokeDasharray = `${length.toFixed(1)} ${(total + 20).toFixed(1)}`;
  }
  root.querySelectorAll<HTMLElement>('[data-rail-anchor]').forEach((el) => {
    if (el.closest('[data-rail-root]') !== root) return;
    const p = byKey.get(el.dataset.railAnchor ?? '');
    const where = el.dataset.railWhere ?? 'mid';
    if (!p || (where === 'comet' && !heads.has(p.key))) {
      el.dataset.railOff = '';
      return;
    }
    delete el.dataset.railOff;
    if (where === 'comet') {
      const f = Math.max(0, Math.min(1, p.comet ?? 0));
      const k = f < 0.14 ? f / 0.14 : f > 0.86 ? (1 - f) / 0.14 : 1;
      const ke = easeOutCubic(k);
      const h = heads.get(p.key)!;
      el.style.transform = `translate(${h.x.toFixed(1)}px, ${(h.y - 16).toFixed(1)}px) translate(-50%, -100%) scale(${(0.6 + 0.4 * ke).toFixed(3)})`;
      el.style.opacity = ke.toFixed(3);
      return;
    }
    let at = p.mid;
    if (where !== 'mid') {
      const pe = pathEl(p.key);
      if (pe && typeof pe.getTotalLength === 'function') {
        const total = pe.getTotalLength();
        if (where === 'half') {
          const hp = pe.getPointAtLength(total / 2);
          at = { x: hp.x, y: hp.y };
        } else {
          const end = pe.getPointAtLength(where === 'source' ? 0 : total);
          at = { x: end.x, y: (end.y + p.mid.y) / 2 };
        }
      }
    }
    el.style.left = `${at.x.toFixed(1)}px`;
    el.style.top = `${at.y.toFixed(1)}px`;
  });
}

/* ── Sparkline type="string": one string tied between two voices ──
   Tied at both ends, so it can only vibrate in place: string harmonics
   sin(nπx), each breathing on its own slow clock (a standing wave; nothing
   travels). A voice shakes it hardest near its own end and calms toward the
   listener. Strands share the harmonics with offset phases, like one cord. */
const STRING_HARMONICS: readonly (readonly [number, number, number])[] = [
  [1, 0.55, 2.1],
  [2, 0.42, 3.3],
  [3, 0.3, 4.6],
  [5, 0.2, 6.2],
  [8, 0.11, 8.1],
];
/** [phase offset, scale] of each strand; the first is the lead strand. */
export const SPARK_STRING_STRANDS: readonly (readonly [number, number])[] = [
  [0, 1],
  [0.55, 0.9],
  [1.1, 0.8],
  [1.65, 0.7],
  [2.2, 0.6],
  [2.75, 0.5],
];

/** The path of one strand on a 400×56 box. `level` 0–1 is the voice;
 *  `side` the end it comes from; `time` in seconds; `still` holds one shape
 *  (reduced motion). Silent is the straight line `M0 28H400`. */
export function sparkStringPath(level: number, side: 'start' | 'end', time: number, strand: number, still = false): string {
  if (level < 0.004) return 'M0 28H400';
  const [ph, sc] = SPARK_STRING_STRANDS[strand] ?? [0, 1];
  const points = 72;
  let d = '';
  for (let j = 0; j <= points; j++) {
    const x = j / points;
    const u = side === 'start' ? x : 1 - x;
    const env = Math.pow(Math.sin(Math.PI * x), 0.7) * (1.15 - 0.85 * u);
    let y = 0;
    for (const [n, w, om] of STRING_HARMONICS) {
      y += w * Math.sin(n * Math.PI * x) * (still ? Math.cos(ph + n) : Math.cos(om * time * 0.55 + ph * n + (side === 'start' ? 0 : 1.3)));
    }
    const yy = 28 + 40 * Math.min(1, Math.sqrt(level) * 1.15) * sc * env * (y / 1.1);
    d += `${j ? 'L' : 'M'}${(x * 400).toFixed(1)} ${yy.toFixed(2)}`;
  }
  return d;
}

/* ── GenerationWell: an image develops out of a field of dots ── */
const smoothStep = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
export { smoothStep };
const dotHash = (i: number, j: number) => {
  const x = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** The rounded-rect outline a GenerationWell's progress traces, starting at
 *  12 o'clock and running clockwise (`w`×`h`, corner `r`, 0.75 inset). */
export function generationOutlinePath(w: number, h: number, r: number): string {
  const k = r - 0.75;
  return `M${w / 2} 0.75H${w - r}A${k} ${k} 0 0 1 ${w - 0.75} ${r}V${h - r}A${k} ${k} 0 0 1 ${w - r} ${h - 0.75}H${r}A${k} ${k} 0 0 1 0.75 ${h - r}V${r}A${k} ${k} 0 0 1 ${r} 0.75Z`;
}

/** Draws one frame of the dot-grid develop on `canvas`: a quiet field of
 *  dots that breathe in place, take the image's colour and grow from the
 *  centre out as `progress` runs 0–1, over a soft colour field, until they
 *  merge into the picture. `over` develops over an image already there (an
 *  edit): no field, and the waiting dots stay hidden. `scratch` is a reusable
 *  offscreen canvas. `time` in ms. */
export function drawGenerationDots(
  canvas: HTMLCanvasElement,
  image: HTMLImageElement | null,
  progress: number,
  time: number,
  o: { over?: boolean; dark?: boolean; scratch: HTMLCanvasElement },
): void {
  const dpr = Math.min(2, (typeof devicePixelRatio === 'number' && devicePixelRatio) || 1);
  const W = Math.round(canvas.offsetWidth * dpr);
  const H = Math.round(canvas.offsetHeight * dpr);
  if (!W || !H) return;
  if (canvas.width !== W || canvas.height !== H) {
    canvas.width = W;
    canvas.height = H;
  }
  const g = canvas.getContext('2d');
  const sm = o.scratch;
  const step = 6 * dpr;
  const cols = Math.max(1, Math.floor(W / step));
  const rows = Math.max(1, Math.floor(H / step));
  const ox = (W - (cols - 1) * step) / 2;
  const oy = (H - (rows - 1) * step) / 2;
  const ok = !!image && image.complete && image.naturalWidth > 0;
  sm.width = cols;
  sm.height = rows;
  const sx = sm.getContext('2d', { willReadFrequently: true });
  if (!g || !sx) return;
  sx.imageSmoothingQuality = 'high';
  if (ok) sx.drawImage(image, 0, 0, cols, rows);
  else {
    sx.fillStyle = '#b9b6d6';
    sx.fillRect(0, 0, cols, rows);
  }
  let px: Uint8ClampedArray;
  try {
    px = sx.getImageData(0, 0, cols, rows).data;
  } catch {
    // A cross-origin image without CORS can't be read: develop in the latent colour.
    px = new Uint8ClampedArray(cols * rows * 4);
    for (let k = 0; k < px.length; k += 4) {
      px[k] = 185;
      px[k + 1] = 182;
      px[k + 2] = 214;
      px[k + 3] = 255;
    }
  }
  g.clearRect(0, 0, W, H);
  const p = progress;
  const fa = o.over ? 0 : smoothStep(0.12, 0.8, p) * 0.85;
  if (fa > 0.01 && ok) {
    g.save();
    g.globalAlpha = fa;
    g.filter = `blur(${Math.round((22 - 14 * p) * dpr)}px) saturate(1.1)`;
    g.drawImage(sm, -step, -step, W + step * 2, H + step * 2);
    g.restore();
  }
  const L = o.dark ? [118, 114, 168] : [168, 164, 210];
  const cxm = (cols - 1) / 2;
  const cym = (rows - 1) / 2;
  const dmax = Math.hypot(cxm, cym * 1.6) || 1;
  const full = step * 0.47;
  const r0 = step * 0.13;
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const h = dotHash(i, j);
      const dc = Math.hypot(i - cxm, (j - cym) * 1.6) / dmax;
      const thr = 0.6 * (0.62 * dc + 0.38 * h);
      const q = smoothStep(thr, thr + 0.3, p * 1.04);
      const breathe = o.over ? 0 : 1 + 0.28 * Math.sin(time / 900 - dc * 3.2);
      const r = (o.over ? 0 : r0 * breathe * (1 - q)) + full * q;
      if (r < 0.35) continue;
      const k = (j * cols + i) * 4;
      const R = L[0]! + (Math.min(255, px[k]! * 1.04 + 6) - L[0]!) * q;
      const G = L[1]! + (Math.min(255, px[k + 1]! * 1.04 + 6) - L[1]!) * q;
      const B = L[2]! + (Math.min(255, px[k + 2]! * 1.04 + 6) - L[2]!) * q;
      g.fillStyle = `rgba(${R | 0},${G | 0},${B | 0},${o.over ? q : 0.5 + 0.5 * q})`;
      g.beginPath();
      g.arc(ox + i * step, oy + j * step, r, 0, 6.2832);
      g.fill();
    }
  }
}

/**
 * Shares `ticks` ticks out among `weights`, one tick per `max / ticks` units
 * (a 200k window in 100 ticks: one per 2k). Largest remainder, so every part
 * keeps its fair share and the filled ticks add up to the total used. Past
 * `max`, the weights fill every tick.
 */
export function allotTicks(weights: readonly number[], max: number, ticks: number): number[] {
  const w = weights.map((v) => Math.max(0, v));
  const sum = w.reduce((a, v) => a + v, 0);
  const n = Math.max(0, Math.floor(ticks));
  if (!n || !sum) return w.map(() => 0);
  const unit = Math.max(max, sum) / n;
  const raw = w.map((v) => v / unit);
  const out = raw.map(Math.floor);
  let left = Math.min(n, Math.round(sum / unit)) - out.reduce((a, v) => a + v, 0);
  raw
    .map((v, i) => [v - out[i]!, i] as const)
    .sort((a, b) => b[0] - a[0])
    .forEach(([, i]) => {
      if (left > 0) {
        out[i]!++;
        left--;
      }
    });
  return out;
}

/* ── Shared axis (AgentAttempts compare): marks and their labels ── */

/** One mark on a shared axis: `p` its place (0 = the better end), `order`
 *  its place in a tie (ties overlap like an AvatarGroup), `lead` the first of a tie. */
export interface AxisMark {
  key: string;
  value: number;
  p: number;
  order: number;
  lead: boolean;
}

/** Places values on an axis from `start` (better, left) to `end`, in order.
 *  Marks closer than `tie` (a share of the axis) sit together. */
export function axisMarks(items: ReadonlyArray<{ key: string; value: number }>, start: number, end: number, tie = 0.045): AxisMark[] {
  const span = end - start || 1;
  const out = items
    .map((it) => ({ key: it.key, value: it.value, p: Math.max(0, Math.min(1, (it.value - start) / span)), order: 0, lead: true }))
    .sort((a, b) => a.p - b.p);
  let prev: AxisMark | null = null;
  let k = 0;
  for (const m of out) {
    if (prev && Math.abs(m.p - prev.p) < tie) {
      k += 1;
      m.p = prev.p;
      m.order = k;
      m.lead = false;
    } else k = 0;
    prev = m;
  }
  return out;
}

/** Lays labels out left to right so they never collide: each wants to sit
 *  centred on `center` (px) and is `width` wide, within `[0, total]`.
 *  Returns each label's left edge, in the order given (sorted by center). */
export function spreadAxisLabels(labels: ReadonlyArray<{ center: number; width: number }>, total: number, gap = 8): number[] {
  const l = labels.map((o) => Math.max(0, Math.min(total - o.width, o.center - o.width / 2)));
  for (let i = 1; i < l.length; i++) l[i] = Math.max(l[i]!, l[i - 1]! + labels[i - 1]!.width + gap);
  for (let i = l.length - 1; i >= 0; i--) l[i] = Math.min(l[i]!, (i < l.length - 1 ? l[i + 1]! - gap : total) - labels[i]!.width);
  return l;
}

/**
 * The segments of a step-pip bar (`SegmentedProgress` `pills`): the steps
 * before `index` done, `index` running, the rest still to come.
 */
export function stepPips(index: number, count: number): { key: string; status: 'done' | 'running' | 'pending' }[] {
  return Array.from({ length: Math.max(0, Math.floor(count)) }, (_, j) => ({
    key: String(j),
    status: j < index ? 'done' : j === index ? 'running' : 'pending',
  }));
}
