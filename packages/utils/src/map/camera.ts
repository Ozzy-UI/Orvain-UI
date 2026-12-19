/**
 * The GeoMap camera: what part of the map is in view, how it moves and how a
 * point lands on the screen. Framework-free, so the React and Vue GeoMaps
 * share one behaviour: fly to a frame, zoom in steps, drag, follow a moving
 * point, and the limits that keep the map in frame.
 *
 * `view` means, per appearance:
 * - `globe`: `x`, `y` the longitude and latitude at the centre, `k` the zoom (1 fits).
 * - `flat`, `dots`: `k` the zoom over the fitted world (1 fits), `x`, `y` the pan in px.
 * - `area`, `plan`: `x`, `y` the plan point at the centre, `k` screen px per plan unit.
 */
import {
  equalEarth,
  equalEarthFit,
  geoInterpolate,
  orthographic,
  worldLandWithoutAntarctica,
  type FlatProjection,
  type GeoCoordinates,
  type GeoPolygon,
  type Orthographic,
  type ScreenPoint,
} from './geo';
import { prefersReducedMotion } from '../motion';

export type GeoMapAppearance = 'globe' | 'flat' | 'dots' | 'area' | 'plan';

export interface GeoMapView {
  x: number;
  y: number;
  k: number;
}

/** Room taken by chrome laid over the map (a floating card): the camera centres on the rest. */
export interface GeoMapInset {
  top?: number | undefined;
  right?: number | undefined;
  bottom?: number | undefined;
  left?: number | undefined;
}

export interface GeoMapCameraOptions {
  appearance: GeoMapAppearance;
  /** `flat` and `dots`: the land the world is fitted to. Default the world without Antarctica. */
  land?: GeoPolygon[] | undefined;
  /** `area` and `plan`: the plan's size, in plan units. */
  size?: [number, number] | undefined;
  /** The view to start from. */
  view?: Partial<GeoMapView> | undefined;
  /** `globe`: where its centre sits, as shares of the width and height. Default `[0.5, 0.5]`. */
  origin?: [number, number] | undefined;
  /** Zoom limits (`k`). Defaults per appearance. */
  minZoom?: number | undefined;
  maxZoom?: number | undefined;
  /** A zoom step's factor. Defaults per appearance. */
  zoomStep?: number | undefined;
}

export interface GeoMapFitOptions {
  /** `globe`: degrees of latitude to aim south of the points, so they sit in the upper part. */
  nudge?: number | undefined;
  /** `flat`, `dots`: the shares of the width and height the points may take. Default 0.42 and 0.34. */
  share?: [number, number] | undefined;
  /** `area`, `plan`: px kept clear around the points. Default 70. */
  padding?: number | undefined;
  /** The most it zooms in to fit. */
  maxZoom?: number | undefined;
  /** A last shift of the centre, in px. */
  offset?: [number, number] | undefined;
}

type Listener = () => void;

const DEFAULTS: Record<GeoMapAppearance, { min: number; max: number; step: number; view: GeoMapView }> = {
  globe: { min: 0.75, max: 1.9, step: 1.3, view: { x: 12, y: 38, k: 1 } },
  flat: { min: 1, max: 5, step: 1.6, view: { x: 0, y: 0, k: 1 } },
  dots: { min: 1, max: 5, step: 1.6, view: { x: 0, y: 0, k: 1 } },
  area: { min: 0.45, max: 2.4, step: 1.4, view: { x: 0, y: 0, k: 1 } },
  plan: { min: 1, max: 3, step: 1.4, view: { x: 0, y: 0, k: 1 } },
};

const easeOut = (t: number) => 1 - Math.pow(1 - t, 4);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const raf = (fn: (now: number) => void): number => (typeof requestAnimationFrame === 'function' ? requestAnimationFrame(fn) : (setTimeout(() => fn(Date.now()), 16) as unknown as number));
const caf = (id: number) => (typeof cancelAnimationFrame === 'function' ? cancelAnimationFrame(id) : clearTimeout(id));
const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

export interface GeoMapCamera {
  readonly appearance: GeoMapAppearance;
  readonly width: number;
  readonly height: number;
  /** The view now. */
  readonly view: GeoMapView;
  /** Where a running move ends (or the view now). */
  readonly target: GeoMapView;
  /** Plan-space zoom limits for `plan` are relative to the fitted zoom; this is the fitted `k`. */
  readonly homeZoom: number;
  readonly canZoomIn: boolean;
  readonly canZoomOut: boolean;
  /** At the starting view (Fit has nothing to do). */
  readonly atHome: boolean;
  /** The camera is following points. */
  readonly following: boolean;
  /** Bumps on every change, for memoising. */
  readonly version: number;
  resize(width: number, height: number): void;
  /** Px kept clear on each side (a panel over the map): framing, and labels sliding inward, keep out of it. */
  readonly inset: { readonly top: number; readonly right: number; readonly bottom: number; readonly left: number };
  setInset(inset: GeoMapInset): void;
  setOrigin(origin: [number, number]): void;
  /** A place (lon/lat) or plan point on the screen; null on the far side of the globe. */
  project(p: [number, number]): ScreenPoint | null;
  /** The same, through the glass on the globe's far side. */
  projectThrough(p: [number, number]): ScreenPoint;
  /** The point under a screen position (lon/lat or plan units), or null off the globe. */
  invert(p: ScreenPoint): [number, number] | null;
  /** `globe`: the projection now. */
  globe(view?: GeoMapView): Orthographic | null;
  /** `flat`, `dots`: the projection now (or at another view). */
  flat(view?: GeoMapView): FlatProjection | null;
  /** `flat`, `dots`: the projection at zoom 1. */
  flatBase(): FlatProjection | null;
  /** `area`, `plan`: the SVG viewBox showing the plan as the camera sees it. */
  viewBox(view?: GeoMapView): [number, number, number, number];
  /** The view that frames these points. */
  frame(points: [number, number][], opts?: GeoMapFitOptions): GeoMapView;
  set(view: Partial<GeoMapView>): void;
  fly(view: Partial<GeoMapView>, ms?: number, done?: () => void): void;
  fit(points: [number, number][], opts?: GeoMapFitOptions & { ms?: number }): void;
  zoomBy(factor: number, around?: ScreenPoint, ms?: number): void;
  zoomIn(): void;
  zoomOut(): void;
  /** Back to the starting view. */
  home(ms?: number): void;
  /** Starts a drag at the view now. */
  dragStart(): void;
  /** Moves by the px the pointer travelled since `dragStart`. */
  dragTo(dx: number, dy: number): void;
  /** Pans by px (the arrow keys). */
  panBy(dx: number, dy: number): void;
  /** Keeps these points in frame, easing after them as they move; null stops. */
  follow(points: [number, number][] | null, opts?: GeoMapFitOptions): void;
  stop(): void;
  subscribe(fn: Listener): () => void;
  destroy(): void;
}

export function createGeoMapCamera(options: GeoMapCameraOptions): GeoMapCamera {
  const a = options.appearance;
  const d = DEFAULTS[a];
  const min = options.minZoom ?? d.min;
  const max = options.maxZoom ?? d.max;
  const step = options.zoomStep ?? d.step;
  const land = options.land ?? (a === 'flat' || a === 'dots' ? worldLandWithoutAntarctica() : []);
  const [PW, PH] = options.size ?? [1000, 600];
  let W = 0;
  let H = 0;
  let inset: { top: number; right: number; bottom: number; left: number } = { top: 0, right: 0, bottom: 0, left: 0 };
  let origin: [number, number] = options.origin ?? [0.5, 0.5];
  let base: { scale: number; translate: ScreenPoint } = { scale: 1, translate: [0, 0] };
  const start: GeoMapView = { ...d.view, ...(a === 'plan' || a === 'area' ? { x: PW / 2, y: PH / 2 } : {}), ...options.view };
  let home: GeoMapView = { ...start };
  let view: GeoMapView = { ...start };
  let target: GeoMapView = { ...start };
  let version = 0;
  let anim = 0;
  let followPts: [number, number][] | null = null;
  let followOpts: GeoMapFitOptions = {};
  let followRaf = 0;
  let dragFrom: GeoMapView = { ...view };
  // the view has been placed (set, flown, dragged or followed once): until then a follow starts framed, not eased in
  let placed = false;
  const listeners = new Set<Listener>();
  const emit = () => {
    version += 1;
    listeners.forEach((fn) => fn());
  };

  /* zoom limits: `plan` is relative to the fitted zoom */
  const planHome = () => (W && H ? Math.min(W / PW, H / PH) : 1);
  const kMin = () => (a === 'plan' ? planHome() * min : min);
  const kMax = () => (a === 'plan' ? planHome() * max : max);

  /** Keeps a view inside its limits: the flat map covers the frame, a plan stays in view. */
  function clampView(v: GeoMapView): GeoMapView {
    const k = clamp(v.k, kMin(), kMax());
    if (a === 'globe') return { x: v.x, y: clamp(v.y, -70, 70), k };
    if (a === 'flat' || a === 'dots') return { k, x: clamp(v.x, W - W * k, 0), y: clamp(v.y, H - H * k, 0) };
    if (a === 'plan') {
      const vw = W / k;
      const vh = H / k;
      const x = vw >= PW ? PW / 2 : clamp(v.x, vw / 2, PW - vw / 2);
      const y = vh >= PH ? PH / 2 : clamp(v.y, vh / 2, PH - vh / 2);
      return { x, y, k };
    }
    return { x: v.x, y: v.y, k };
  }

  const centre = (): ScreenPoint => [inset.left + (W - inset.left - inset.right) / 2, inset.top + (H - inset.top - inset.bottom) / 2];

  function globeAt(v: GeoMapView): Orthographic {
    const r = Math.min(H * 0.56, W * 0.42) * v.k;
    return orthographic(r, [W * origin[0], H * origin[1]], [-v.x, -v.y]);
  }
  function flatAt(v: GeoMapView): FlatProjection {
    return equalEarth(base.scale * v.k, [base.translate[0] * v.k + v.x, base.translate[1] * v.k + v.y]);
  }
  function planToScreen(p: [number, number], v: GeoMapView): ScreenPoint {
    const [cx, cy] = centre();
    return [(p[0] - v.x) * v.k + cx, (p[1] - v.y) * v.k + cy];
  }

  function project(p: [number, number]): ScreenPoint | null {
    if (a === 'globe') {
      const g = globeAt(view);
      return g.depth(p) < 0.02 ? null : g.project(p);
    }
    if (a === 'flat' || a === 'dots') return flatAt(view).project(p);
    return planToScreen(p, view);
  }
  function projectThrough(p: [number, number]): ScreenPoint {
    if (a === 'globe') return globeAt(view).project(p);
    return project(p)!;
  }
  function invert(s: ScreenPoint): [number, number] | null {
    if (a === 'globe') return globeAt(view).invert(s);
    if (a === 'flat' || a === 'dots') return flatAt(view).invert(s);
    const [cx, cy] = centre();
    return [(s[0] - cx) / view.k + view.x, (s[1] - cy) / view.k + view.y];
  }

  function frame(points: [number, number][], o: GeoMapFitOptions = {}): GeoMapView {
    if (!points.length) return { ...home };
    if (a === 'globe') {
      const mid = points.length === 2 ? geoInterpolate(points[0]!, points[1]!)(0.5) : meanLonLat(points);
      return clampView({ x: mid[0], y: clamp(mid[1] - (o.nudge ?? 0), -60, 60), k: target.k });
    }
    if (a === 'flat' || a === 'dots') {
      const b = equalEarth(base.scale, base.translate);
      const ps = points.map((p) => b.project(p));
      const [x0, y0, x1, y1] = bounds(ps);
      const [fw, fh] = o.share ?? [0.42, 0.34];
      const k = clamp(Math.min((W * fw) / Math.max(x1 - x0, 0.0001), (H * fh) / Math.max(y1 - y0, 0.0001)), 1, Math.min(o.maxZoom ?? 2.6, kMax()));
      const off = o.offset ?? [0, 0];
      return clampView({ k, x: W / 2 - ((x0 + x1) / 2) * k + off[0], y: H / 2 - ((y0 + y1) / 2) * k + off[1] });
    }
    const [x0, y0, x1, y1] = bounds(points);
    const pad = o.padding ?? 70;
    const fw = W - inset.left - inset.right;
    const fh = H - inset.top - inset.bottom;
    const k = clamp(Math.min((fw - pad * 2) / (x1 - x0 || 1), (fh - pad * 2) / (y1 - y0 || 1)), kMin(), Math.min(o.maxZoom ?? kMax(), kMax()));
    return clampView({ x: (x0 + x1) / 2, y: (y0 + y1) / 2, k });
  }

  function stopAnim() {
    if (anim) caf(anim);
    anim = 0;
  }
  function set(v: Partial<GeoMapView>) {
    placed = true;
    stopAnim();
    view = clampView({ ...view, ...v });
    target = { ...view };
    emit();
  }
  function fly(v: Partial<GeoMapView>, ms = 800, done?: () => void) {
    placed = true;
    stopAnim();
    const to = clampView({ ...view, ...v });
    target = to;
    if (prefersReducedMotion() || ms <= 0 || !W) {
      view = { ...to };
      emit();
      done?.();
      return;
    }
    const from = { ...view };
    // the globe turns the short way round
    let dx = to.x - from.x;
    if (a === 'globe') dx = ((((dx + 540) % 360) + 360) % 360) - 180;
    const t0 = now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / ms);
      const e = easeOut(p);
      view = { x: from.x + dx * e, y: lerp(from.y, to.y, e), k: lerp(from.k, to.k, e) };
      emit();
      if (p < 1) anim = raf(tick);
      else {
        anim = 0;
        view = { ...to, x: from.x + dx };
        done?.();
      }
    };
    anim = raf(tick);
  }
  function zoomBy(f: number, around?: ScreenPoint, ms = 450) {
    stopFollow();
    const from = target;
    const k = clamp(from.k * f, kMin(), kMax());
    if (a === 'globe') return fly({ k }, ms);
    const [cx, cy] = around ?? centre();
    if (a === 'flat' || a === 'dots') return fly({ k, x: cx - ((cx - from.x) * k) / from.k, y: cy - ((cy - from.y) * k) / from.k }, ms);
    const [ox, oy] = centre();
    const wx = from.x + (cx - ox) / from.k;
    const wy = from.y + (cy - oy) / from.k;
    fly({ k, x: wx - (cx - ox) / k, y: wy - (cy - oy) / k }, ms);
  }
  function stopFollow() {
    if (!followPts) return;
    followPts = null;
    if (followRaf) caf(followRaf);
    followRaf = 0;
    emit();
  }
  let followLast = 0;
  function followTick(t: number) {
    followRaf = 0;
    if (!followPts || !W) return;
    const dt = Math.min(0.05, (t - followLast) / 1000 || 0.016);
    followLast = t;
    const to = frame(followPts, followOpts);
    // the first frame of a map that mounts following points is already on them (no swoop in from the start view)
    const first = !placed;
    placed = true;
    const e = prefersReducedMotion() || first ? 1 : 1 - Math.pow(0.2, dt);
    const nx = view.x + (to.x - view.x) * e;
    const ny = view.y + (to.y - view.y) * e;
    const nk = view.k + (to.k - view.k) * (first ? 1 : e * 0.6);
    const moved = Math.abs(nx - view.x) + Math.abs(ny - view.y) + Math.abs(nk - view.k) * 100 > 0.01;
    view = { x: nx, y: ny, k: nk };
    target = { ...view };
    if (moved) emit();
    followRaf = raf(followTick);
  }

  const camera: GeoMapCamera = {
    appearance: a,
    get width() {
      return W;
    },
    get height() {
      return H;
    },
    get view() {
      return view;
    },
    get target() {
      return target;
    },
    get homeZoom() {
      return home.k;
    },
    get inset() {
      return inset;
    },
    get canZoomIn() {
      return target.k < kMax() - 1e-3;
    },
    get canZoomOut() {
      return target.k > kMin() + 1e-3;
    },
    get atHome() {
      const t = target;
      return Math.abs(t.k - home.k) < 0.01 * home.k && (a === 'globe' || (Math.abs(t.x - home.x) < 1 && Math.abs(t.y - home.y) < 1));
    },
    get following() {
      return !!followPts;
    },
    get version() {
      return version;
    },
    resize(w, h) {
      if (w === W && h === H) return;
      const first = !W;
      W = w;
      H = h;
      if (a === 'flat' || a === 'dots') base = equalEarthFit(land, 10, 12, W - 10, H - 12);
      if (a === 'plan') {
        // at home before the resize: stay at home (the fitted zoom changes with the size)
        const wasHome = !first && Math.abs(target.k - home.k) < 0.01 * home.k && Math.abs(target.x - home.x) < 1 && Math.abs(target.y - home.y) < 1;
        home = { x: PW / 2, y: PH / 2, k: planHome() };
        if ((first && !options.view?.k) || wasHome) {
          view = { ...home };
          target = { ...home };
        }
      }
      view = clampView(view);
      target = clampView(target);
      emit();
    },
    setInset(i) {
      inset = { top: i.top ?? 0, right: i.right ?? 0, bottom: i.bottom ?? 0, left: i.left ?? 0 };
      emit();
    },
    setOrigin(o) {
      if (o[0] === origin[0] && o[1] === origin[1]) return;
      origin = o;
      emit();
    },
    project,
    projectThrough,
    invert,
    globe: (v) => (a === 'globe' && W ? globeAt(v ?? view) : null),
    flat: (v) => ((a === 'flat' || a === 'dots') && W ? flatAt(v ?? view) : null),
    flatBase: () => ((a === 'flat' || a === 'dots') && W ? equalEarth(base.scale, base.translate) : null),
    viewBox(v = view) {
      const [cx, cy] = centre();
      return [v.x - cx / v.k, v.y - cy / v.k, W / v.k, H / v.k];
    },
    frame,
    set,
    fly(v, ms, done) {
      stopFollow();
      fly(v, ms, done);
    },
    fit(points, o = {}) {
      stopFollow();
      fly(frame(points, o), o.ms ?? (a === 'globe' ? 1000 : 900));
    },
    zoomBy,
    zoomIn: () => zoomBy(step),
    zoomOut: () => zoomBy(1 / step),
    home(ms = 600) {
      stopFollow();
      fly(a === 'globe' ? { ...home } : home, ms);
    },
    dragStart() {
      placed = true;
      stopAnim();
      stopFollow();
      dragFrom = { ...view };
    },
    dragTo(dx, dy) {
      if (a === 'globe') {
        const k = 0.28 / view.k;
        view = clampView({ x: dragFrom.x - dx * k, y: dragFrom.y + dy * k, k: view.k });
      } else if (a === 'flat' || a === 'dots') view = clampView({ k: view.k, x: dragFrom.x + dx, y: dragFrom.y + dy });
      else view = clampView({ k: view.k, x: dragFrom.x - dx / view.k, y: dragFrom.y - dy / view.k });
      target = { ...view };
      emit();
    },
    panBy(dx, dy) {
      stopFollow();
      dragFrom = { ...view };
      camera.dragTo(-dx, -dy);
    },
    follow(points, o = {}) {
      followOpts = o;
      if (!points) return stopFollow();
      const was = !!followPts;
      followPts = points;
      if (!was) {
        stopAnim();
        followLast = now();
        emit();
      }
      if (!followRaf) followRaf = raf(followTick);
    },
    stop() {
      stopAnim();
      stopFollow();
    },
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    destroy() {
      stopAnim();
      if (followRaf) caf(followRaf);
      followRaf = 0;
      followPts = null;
      listeners.clear();
    },
  };
  return camera;
}

function bounds(ps: [number, number][]): [number, number, number, number] {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const [x, y] of ps) {
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  return [x0, y0, x1, y1];
}
function meanLonLat(ps: GeoCoordinates[]): GeoCoordinates {
  let x = 0;
  let y = 0;
  let z = 0;
  for (const [l, p] of ps) {
    const lr = (l * Math.PI) / 180;
    const pr = (p * Math.PI) / 180;
    x += Math.cos(pr) * Math.cos(lr);
    y += Math.cos(pr) * Math.sin(lr);
    z += Math.sin(pr);
  }
  return [(Math.atan2(y, x) * 180) / Math.PI, (Math.atan2(z, Math.hypot(x, y)) * 180) / Math.PI];
}
