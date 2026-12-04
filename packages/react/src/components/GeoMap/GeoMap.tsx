import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type HTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';
import { clsx } from 'clsx';
import {
  circlePath,
  createGeoMapCamera,
  geoMapAreaDrawing,
  graticule,
  orthographicLinesPath,
  orthographicPolygonsPath,
  paintMapDots,
  polygonsPath,
  flatOutlinePath,
  projectedPath,
  worldLand,
  worldLandWithoutAntarctica,
  type GeoMapAppearance,
  type GeoMapAreaPark,
  type GeoMapAreaSpec,
  type GeoMapCamera,
  type GeoMapFitOptions,
  type GeoMapInset,
  type GeoMapView,
  type GeoPolygon,
  type MapHeatPoint,
  type MapPoint,
} from '@orvain/utils';
import { useIsomorphicLayoutEffect } from '../../internal/useIsomorphicLayoutEffect';
import { GeoMapContext, type GeoMapContextValue } from './context';
import styles from '@orvain/styles/components/GeoMap/GeoMap.module.css';

export interface GeoMapProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** `globe` (orthographic, on ink), `flat` (Equal Earth), `dots` (a dot grid with heat),
   *  `area` (a city drawn from `area`) or `plan` (your own units, `plan`). Default `flat`. */
  appearance?: GeoMapAppearance | undefined;
  /** What the map shows, for assistive tech ("Map of sales by city"). */
  label: string;
  /** `globe`, `flat`, `dots`: the land. Default the world (`flat` and `dots` leave Antarctica out). */
  land?: GeoPolygon[] | undefined;
  /** `area`: the city to draw. */
  area?: GeoMapAreaSpec | undefined;
  /** `plan`: its size in plan units. Default 1000 × 600. */
  plan?: { width: number; height: number } | undefined;
  /** `plan`, `area`: SVG in plan units drawn under the children (walls, water, a grid). */
  decor?: ReactNode;
  /** `plan`, `area`: SVG in plan units drawn over the zones (an axis, ticks). */
  overlay?: ReactNode;
  /** `dots`: places that glow, by value. */
  heat?: MapHeatPoint[] | undefined;
  /** `area`: a route kept in focus; the rest of the city sits a step back. */
  focus?: MapPoint[] | undefined;
  /** The view to start from (see `GeoMapView`). */
  initialView?: Partial<GeoMapView> | undefined;
  /** `globe`: where its centre sits, as shares of the width and height. Default `[0.5, 0.5]`. */
  origin?: [number, number] | undefined;
  /** Room taken by chrome over the map (a floating card): fits and follows centre on the rest. */
  inset?: GeoMapInset | undefined;
  /** Drag to turn (globe) or pan. Default on, except `dots`. */
  draggable?: boolean | undefined;
  /** Keeps these points in frame and eases after them as they move. Dragging or zooming lets go. */
  follow?: [number, number][] | null | undefined;
  followOptions?: GeoMapFitOptions | undefined;
  /** The camera stopped following because the map was moved by hand. */
  onFollowEnd?: () => void;
  /** A click on the map itself, not on a marker, zone or control. */
  onBackgroundClick?: () => void;
  /** Markers, routes, labels, zones, a callout and MapControls. */
  children?: ReactNode;
}

export interface GeoMapHandle {
  camera: GeoMapCamera | null;
  /** Frames these points (lon/lat, or plan units). */
  fit(points: [number, number][], options?: GeoMapFitOptions & { ms?: number }): void;
  flyTo(view: Partial<GeoMapView>, ms?: number): void;
  zoomIn(): void;
  zoomOut(): void;
  /** Back to the starting view. */
  home(ms?: number): void;
}

const isUi = (t: EventTarget | null) => t instanceof Element && !!t.closest('button, a, input, [data-map-ui]');
const cssVar = (el: Element, name: string, fallback: string) => getComputedStyle(el).getPropertyValue(name).trim() || fallback;

/**
 * GeoMap — the surface every map sits on: the globe, the flat world, a dot
 * world, a city drawn like a printed map, or a plan in your own units. It owns
 * the camera (fly to a frame, zoom in steps, drag, follow a moving point) and
 * lays its children out from map coordinates, at their screen size.
 */
export const GeoMap = forwardRef<GeoMapHandle, GeoMapProps>(
  (
    {
      appearance = 'flat',
      label,
      land,
      area,
      plan,
      decor,
      overlay,
      heat,
      focus,
      initialView,
      origin,
      inset,
      draggable,
      follow,
      followOptions,
      onFollowEnd,
      onBackgroundClick,
      children,
      className,
      onKeyDown,
      ...rest
    },
    ref,
  ) => {
    const uid = useId().replace(/:/g, '');
    const rootRef = useRef<HTMLDivElement>(null);
    const [root, setRoot] = useState<HTMLDivElement | null>(null);
    const planSize = useMemo<[number, number]>(
      () => (appearance === 'area' && area ? [area.width, area.height] : [plan?.width ?? 1000, plan?.height ?? 600]),
      [appearance, area, plan?.width, plan?.height],
    );
    const flatLand = useMemo(() => land ?? (appearance === 'globe' ? worldLand() : worldLandWithoutAntarctica()), [land, appearance]);
    const camera = useMemo(
      () => createGeoMapCamera({ appearance, land: flatLand, size: planSize, view: initialView, origin }),
      // a new camera only when the kind of map changes
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [appearance, flatLand, planSize[0], planSize[1]],
    );
    useEffect(() => () => camera.destroy(), [camera]);
    const version = useSyncExternalStore(
      camera.subscribe,
      () => camera.version,
      () => 0,
    );
    useIsomorphicLayoutEffect(() => {
      if (origin) camera.setOrigin(origin);
    }, [camera, origin?.[0], origin?.[1]]);
    const insetKey = JSON.stringify(inset ?? {});
    useIsomorphicLayoutEffect(() => camera.setInset(inset ?? {}), [camera, insetKey]);

    /* size */
    useIsomorphicLayoutEffect(() => {
      const el = rootRef.current;
      if (!el) return undefined;
      setRoot(el);
      const measure = () => camera.resize(el.clientWidth, el.clientHeight);
      measure();
      if (typeof ResizeObserver !== 'function') return undefined;
      const ro = new ResizeObserver(measure);
      ro.observe(el);
      return () => ro.disconnect();
    }, [camera]);

    /* follow */
    const followKey = follow ? follow.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ') : '';
    const followOptsKey = JSON.stringify(followOptions ?? {});
    useEffect(() => {
      camera.follow(follow ?? null, followOptions);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [camera, followKey, followOptsKey]);
    // dragging, zooming or a fit lets go of the points: tell the block once
    const following = useRef(false);
    useEffect(() => {
      if (following.current && !camera.following && follow) onFollowEnd?.();
      following.current = camera.following;
    });

    useImperativeHandle(
      ref,
      () => ({
        camera,
        fit: (points, options) => camera.fit(points, options),
        flyTo: (view, ms) => camera.fly(view, ms),
        zoomIn: () => camera.zoomIn(),
        zoomOut: () => camera.zoomOut(),
        home: (ms) => camera.home(ms),
      }),
      [camera],
    );

    /* drag, click, wheel, keys */
    const canDrag = draggable ?? appearance !== 'dots';
    const [dragging, setDragging] = useState(false);
    const drag = useRef<{ x: number; y: number; id: number; moved: boolean; ui: boolean } | null>(null);
    const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
      rest.onPointerDown?.(e);
      if (e.button !== 0) return;
      const ui = isUi(e.target);
      drag.current = { x: e.clientX, y: e.clientY, id: e.pointerId, moved: false, ui };
    };
    const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
      rest.onPointerMove?.(e);
      const d = drag.current;
      if (!d || d.ui || !canDrag) return;
      const dx = e.clientX - d.x;
      const dy = e.clientY - d.y;
      if (!d.moved) {
        if (Math.hypot(dx, dy) < 4) return;
        if (appearance === 'plan' && camera.atHome) return;
        d.moved = true;
        camera.dragStart();
        try {
          rootRef.current?.setPointerCapture(d.id);
        } catch {
          /* the pointer already went */
        }
        setDragging(true);
      }
      camera.dragTo(dx, dy);
    };
    const endDrag = (e: ReactPointerEvent<HTMLDivElement>, click: boolean) => {
      const d = drag.current;
      drag.current = null;
      if (dragging) setDragging(false);
      if (click && d && !d.moved && !d.ui && !isUi(e.target)) onBackgroundClick?.();
    };
    useEffect(() => {
      const el = rootRef.current;
      if (!el) return undefined;
      const wheel = (e: WheelEvent) => {
        if (!(e.ctrlKey || e.metaKey) || appearance === 'dots') return;
        e.preventDefault();
        const r = el.getBoundingClientRect();
        camera.zoomBy(Math.exp(-e.deltaY * 0.01), [e.clientX - r.left, e.clientY - r.top], 0);
      };
      el.addEventListener('wheel', wheel, { passive: false });
      return () => el.removeEventListener('wheel', wheel);
    }, [camera, appearance]);
    const handleKey = (e: ReactKeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(e);
      if (e.defaultPrevented || e.target !== e.currentTarget) return;
      const step: Record<string, [number, number]> = { ArrowLeft: [-40, 0], ArrowRight: [40, 0], ArrowUp: [0, -40], ArrowDown: [0, 40] };
      const s = step[e.key];
      if (s && canDrag) {
        e.preventDefault();
        camera.panBy(s[0], s[1]);
      } else if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        camera.zoomIn();
      } else if (e.key === '-') {
        e.preventDefault();
        camera.zoomOut();
      }
    };

    // the map is a focusable group that pans with the arrow keys and by dragging
    const surface: HTMLAttributes<HTMLDivElement> = {
      tabIndex: canDrag ? 0 : undefined,
      onPointerDown,
      onPointerMove,
      onPointerUp: (e) => {
        rest.onPointerUp?.(e);
        endDrag(e, true);
      },
      onPointerCancel: (e) => {
        rest.onPointerCancel?.(e);
        endDrag(e, false);
      },
      onKeyDown: handleKey,
    };

    const ctx = useMemo<GeoMapContextValue>(
      () => ({ camera, appearance, surface: appearance === 'globe' ? 'ink' : 'light', version, width: camera.width, height: camera.height, root }),
      [camera, appearance, version, root],
    );

    return (
      <div
        ref={rootRef}
        role="group"
        aria-roledescription="map"
        aria-label={label}
        className={clsx(styles.root, className)}
        data-appearance={appearance}
        data-surface={ctx.surface}
        data-drag={canDrag && !(appearance === 'plan' && camera.atHome) ? '' : undefined}
        data-dragging={dragging ? '' : undefined}
        {...rest}
        {...surface}
      >
        <GeoMapContext.Provider value={ctx}>
          {camera.width > 0 && (
            <>
              {appearance === 'globe' && <GlobeBase uid={uid} camera={camera} land={flatLand} version={version} />}
              {appearance === 'flat' && <FlatBase uid={uid} camera={camera} land={flatLand} version={version} />}
              {appearance === 'dots' && <DotsBase camera={camera} land={flatLand} heat={heat} version={version} root={root} />}
              {appearance === 'area' && area && <AreaBase uid={uid} camera={camera} spec={area} focus={focus} decor={decor} version={version} />}
              {appearance === 'plan' && <PlanBase uid={uid} camera={camera} decor={decor} version={version} />}
            </>
          )}
          {camera.width > 0 && children}
          {camera.width > 0 && overlay && (appearance === 'plan' || appearance === 'area') && (
            <svg className={clsx(styles.layer, styles.planOver, styles.plan)} viewBox={camera.viewBox().join(' ')} aria-hidden="true">
              {overlay}
            </svg>
          )}
        </GeoMapContext.Provider>
      </div>
    );
  },
);
GeoMap.displayName = 'GeoMap';

/* ── globe: land a flat tint with a 1px edge on a hairline graticule; the far side shows through faintly ── */
const GRATICULE_15 = graticule(15, [-80, 80]);
function GlobeBase({ uid, camera, land, version }: { uid: string; camera: GeoMapCamera; land: GeoPolygon[]; version: number }) {
  const g = camera.globe();
  const d = useMemo(() => {
    if (!g) return null;
    const [cx, cy] = g.translate;
    const front = orthographicPolygonsPath(land, g, 'front');
    return {
      atmosphere: circlePath(cx, cy, g.scale + 9),
      sphere: circlePath(cx, cy, g.scale),
      backLines: orthographicLinesPath(GRATICULE_15, g, 'back'),
      back: orthographicPolygonsPath(land, g, 'back'),
      lines: orthographicLinesPath(GRATICULE_15, g, 'front'),
      front,
    };
    // the projection follows `version`
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [version, land]);
  if (!d) return null;
  return (
    <svg className={clsx(styles.layer, styles.base)} aria-hidden="true">
      <defs>
        <pattern id={`${uid}-st`} width="3.2" height="3.2" patternUnits="userSpaceOnUse">
          <circle cx="1.6" cy="1.6" r="0.62" className={styles.stipple} />
        </pattern>
      </defs>
      <path className={styles.atmosphere} d={d.atmosphere} />
      <path className={styles.sphere} d={d.sphere} />
      <path className={styles.backLine} d={d.backLines} />
      <path className={styles.back} d={d.back} />
      <path className={styles.graticule} d={d.lines} />
      <path className={styles.land} d={d.front} />
      <path d={d.front} fill={`url(#${uid}-st)`} />
    </svg>
  );
}

/* ── flat: Equal Earth drawn once at zoom 1, moved by one transform ── */
const GRATICULE_20 = graticule(20, [-60, 84]);
function FlatBase({ uid, camera, land, version }: { uid: string; camera: GeoMapCamera; land: GeoPolygon[]; version: number }) {
  const b = camera.flatBase();
  const key = b ? `${b.scale.toFixed(3)},${b.translate.join(',')}` : '';
  const d = useMemo(() => (b ? { lines: projectedPath(GRATICULE_20, b.project, false), land: polygonsPath(land, b.project), outline: flatOutlinePath(b.project) } : null), [key, land]); // eslint-disable-line react-hooks/exhaustive-deps
  void version;
  if (!d) return null;
  const v = camera.view;
  return (
    <svg className={clsx(styles.layer, styles.base)} aria-hidden="true">
      <g transform={`translate(${v.x.toFixed(2)},${v.y.toFixed(2)}) scale(${v.k.toFixed(4)})`}>
        <path className={styles.flatGraticule} d={d.lines} />
        <clipPath id={`${uid}-world`}>
          <path d={d.outline} />
        </clipPath>
        <path className={styles.flatLand} d={d.land} clipPath={`url(#${uid}-world)`} />
      </g>
    </svg>
  );
}

/* ── dots: a sharp 6px grid at every zoom; a move crossfades the old field into a new one ── */
function DotsBase({ camera, land, heat, version, root }: { camera: GeoMapCamera; land: GeoPolygon[]; heat?: MapHeatPoint[] | undefined; version: number; root: HTMLDivElement | null }) {
  const a = useRef<HTMLCanvasElement>(null);
  const b = useRef<HTMLCanvasElement>(null);
  const front = useRef<'a' | 'b'>('a');
  const drawn = useRef<{ view: GeoMapView; heat: string; w: number; h: number; theme: number } | null>(null);
  const [theme, setTheme] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const heatKey = JSON.stringify(heat ?? []);
  // canvas colours follow the theme
  useEffect(() => {
    if (typeof MutationObserver !== 'function') return undefined;
    const bump = () => setTheme((n) => n + 1);
    const mo = new MutationObserver(bump);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme', 'style'] });
    const mq = typeof matchMedia === 'function' ? matchMedia('(prefers-color-scheme: dark)') : null;
    mq?.addEventListener?.('change', bump);
    return () => {
      mo.disconnect();
      mq?.removeEventListener?.('change', bump);
    };
  }, []);
  useIsomorphicLayoutEffect(() => {
    const ca = a.current;
    const cb = b.current;
    if (!ca || !cb || !root) return;
    const t = camera.target;
    const W = camera.width;
    const H = camera.height;
    const last = drawn.current;
    const same = last && last.heat === heatKey && last.w === W && last.h === H && last.theme === theme && Math.abs(last.view.k - t.k) < 1e-4 && Math.abs(last.view.x - t.x) < 0.5 && Math.abs(last.view.y - t.y) < 0.5;
    if (same) return;
    const proj = camera.flat(t);
    if (!proj) return;
    const paint = (cv: HTMLCanvasElement) =>
      paintMapDots(cv, proj, W, H, {
        land,
        heat: heat ?? [],
        dot: cssVar(cv, 'color', 'rgba(7,7,7,.16)'),
        accent: cssVar(root, '--map-accent', '#e4572e'),
      });
    const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const animate = !!last && last.w === W && last.h === H && last.theme === theme && !reduced;
    const [cur, next] = front.current === 'a' ? [ca, cb] : [cb, ca];
    if (!animate) {
      paint(cur);
      cur.dataset.state = '';
      cur.style.transform = '';
      next.dataset.state = 'pre';
    } else {
      const nk = t.k / last.view.k;
      cur.dataset.state = 'out';
      cur.style.transform = `translate(${t.x - last.view.x * nk}px, ${t.y - last.view.y * nk}px) scale(${nk})`;
      paint(next);
      next.dataset.state = 'pre';
      next.style.transform = '';
      requestAnimationFrame(() => {
        next.dataset.state = '';
      });
      front.current = front.current === 'a' ? 'b' : 'a';
      clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        cur.dataset.state = 'pre';
        cur.style.transform = '';
      }, 900);
    }
    drawn.current = { view: { ...t }, heat: heatKey, w: W, h: H, theme };
  }, [version, heatKey, theme, root, land]);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <>
      <canvas ref={a} className={clsx(styles.layer, styles.base, styles.dots)} aria-hidden="true" />
      <canvas ref={b} className={clsx(styles.layer, styles.base, styles.dots)} data-state="pre" aria-hidden="true" />
    </>
  );
}

/* ── area: blocks, parks, main roads, water with a shore and two depth lines; a veil away from the route ── */
function AreaBase({ uid, camera, spec, focus, decor, version }: { uid: string; camera: GeoMapCamera; spec: GeoMapAreaSpec; focus?: MapPoint[] | undefined; decor?: ReactNode; version: number }) {
  const drawing = useMemo(() => geoMapAreaDrawing(spec), [spec]);
  const { width: WW, height: WH } = spec;
  const focusD = focus && focus.length > 1 ? `M${focus.map((p) => `${p[0]} ${p[1]}`).join(' L')}` : '';
  void version;
  const vb = camera.viewBox();
  const k = camera.view.k;
  const tx = -vb[0] * k;
  const ty = -vb[1] * k;
  const ell = (p: GeoMapAreaPark, grow = 0, key?: number) => (
    <ellipse key={key} cx={p.at[0]} cy={p.at[1]} rx={p.rx + grow} ry={p.ry + grow} transform={`rotate(${((p.rotate ?? 0) * 180) / Math.PI} ${p.at[0]} ${p.at[1]})`} />
  );
  return (
    <svg className={clsx(styles.layer, styles.base)} aria-hidden="true">
      <defs>
        <mask id={`${uid}-land`} maskUnits="userSpaceOnUse" x={-200} y={-200} width={WW + 400} height={WH + 400}>
          <rect x={-200} y={-200} width={WW + 400} height={WH + 400} fill="#fff" />
          {drawing.water && <path d={drawing.water} fill="#000" transform="translate(0 -8)" />}
          <g fill="#000">{drawing.parks.map((p, i) => ell(p, 4, i))}</g>
        </mask>
        {drawing.districts.map((dist, i) => (
          <clipPath key={i} id={`${uid}-c${i}`}>
            <path d={dist.cell} />
          </clipPath>
        ))}
        <mask id={`${uid}-veil`} maskUnits="userSpaceOnUse" x={-400} y={-400} width={WW + 800} height={WH + 800}>
          <rect x={-400} y={-400} width={WW + 800} height={WH + 800} fill="#fff" />
          {focusD && (
            <g fill="none" stroke="#000" strokeLinecap="round" strokeLinejoin="round">
              {[300, 220, 160, 110].map((w) => (
                <path key={w} d={focusD} strokeWidth={w} strokeOpacity={0.3} />
              ))}
              <path d={focusD} strokeWidth={70} />
            </g>
          )}
        </mask>
      </defs>
      <g transform={`translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${k.toFixed(4)})`}>
        <rect className={styles.areaLand} x={-400} y={-400} width={WW + 800} height={WH + 800} />
        <g className={styles.areaPark}>{drawing.parks.map((p, i) => ell(p, 0, i))}</g>
        <g mask={`url(#${uid}-land)`}>
          {drawing.districts.map((dist, i) => (
            <g key={i} clipPath={`url(#${uid}-c${i})`}>
              <path className={styles.areaBlock} d={dist.blocks} />
            </g>
          ))}
        </g>
        <path className={styles.areaRoadCase} d={drawing.roads} />
        <path className={styles.areaRoad} d={drawing.roads} />
        {drawing.water && <path className={styles.areaWater} d={drawing.water} />}
        {drawing.shore && (
          <>
            <path className={styles.areaShore} d={drawing.shore[0]} />
            <path className={styles.areaDepth} d={drawing.shore[1]} />
            <path className={styles.areaDepth} d={drawing.shore[2]} />
          </>
        )}
        {drawing.bridges && (
          <>
            <path className={styles.areaBridgeCase} d={drawing.bridges} />
            <path className={styles.areaBridge} d={drawing.bridges} />
            <path className={styles.areaBridgeTie} d={drawing.bridges} />
          </>
        )}
        {decor}
        {focusD && <rect className={styles.areaVeil} x={-400} y={-400} width={WW + 800} height={WH + 800} mask={`url(#${uid}-veil)`} />}
      </g>
    </svg>
  );
}

/* ── plan: a stippled floor; the block's walls, water and grid in plan units ── */
function PlanBase({ uid, camera, decor, version }: { uid: string; camera: GeoMapCamera; decor?: ReactNode; version: number }) {
  void version;
  return (
    <svg className={clsx(styles.layer, styles.base, styles.plan)} viewBox={camera.viewBox().join(' ')} aria-hidden="true">
      <defs>
        <pattern id={`${uid}-st`} width="12" height="12" patternUnits="userSpaceOnUse">
          <circle cx="6" cy="6" r="0.9" className={styles.planStipple} />
        </pattern>
      </defs>
      <rect className={styles.planLand} x={-2000} y={-2000} width={5000} height={5000} />
      <rect x={-2000} y={-2000} width={5000} height={5000} fill={`url(#${uid}-st)`} />
      <g className={styles.planDecor}>{decor}</g>
    </svg>
  );
}

/** A hook for blocks: the GeoMap handle as state, so effects can wait for it. */
export function useGeoMapHandle() {
  const [handle, setHandle] = useState<GeoMapHandle | null>(null);
  const ref = useCallback((h: GeoMapHandle | null) => setHandle(h), []);
  return [handle, ref] as const;
}
