import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type HTMLAttributes,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';
import { clsx } from 'clsx';
import { iconMaximize, iconMinus, iconPlus } from '@orvain/icons';
import {
  CANVAS_GRID,
  boundsOfNodes,
  canvasMinimap,
  motionEaseFn,
  motionMs,
  enGeneralCanvas,
  fitCanvasCamera,
  fitCanvasWidth,
  measureCanvasNodes,
  mixCanvasCamera,
  prefersReducedMotion,
  zoomCanvasAt,
  type CanvasCamera,
  type CanvasInsets,
  type CanvasMinimapLink,
  type CanvasMinimapShape,
} from '@orvain/utils';
import { useMessages } from '../../internal/useMessages';
import { useIsomorphicLayoutEffect } from '../../internal/useIsomorphicLayoutEffect';
import { FlatButton } from '../FlatButton';
import { IconButton } from '../IconButton';
import { Divider } from '../Divider';
import { TooltipTrigger } from '../Tooltip';
import styles from '@orvain/styles/components/Canvas/Canvas.module.css';

export type { CanvasCamera, CanvasInsets, CanvasMinimapLink } from '@orvain/utils';

/** What a Canvas hands the nodes inside it. */
export interface CanvasContextValue {
  /** The current zoom (read it when a drag starts). */
  getScale: () => number;
  /** A pointer position in world units. */
  toWorld: (clientX: number, clientY: number) => { x: number; y: number };
}

/** The minimap's drawing box in px: the one place its size is set (the CSS reads it from the vars below). */
export const CANVAS_MINIMAP = { w: 136, h: 132 } as const;

export const CanvasContext = createContext<CanvasContextValue | null>(null);

/** The nearest Canvas, or null outside one. */
export function useCanvas(): CanvasContextValue | null {
  return useContext(CanvasContext);
}

/** Imperative handle: fit the world, or read the camera. */
export interface CanvasHandle {
  fit: (animate?: boolean) => void;
  getCamera: () => CanvasCamera;
  setCamera: (camera: CanvasCamera, animate?: boolean) => void;
  /** A pointer position in world units (the same as `useCanvas().toWorld`, for a parent of the Canvas). */
  toWorld: (clientX: number, clientY: number) => { x: number; y: number };
  root: HTMLDivElement | null;
}

export interface CanvasProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** The world's size in px at 100%; nodes are placed inside it. */
  width: number;
  height: number;
  /** The nodes and connectors, in world units. */
  children?: ReactNode;
  /** Floating parts over the canvas (a top bar, a hint). */
  overlay?: ReactNode;
  /** Bottom-centre, on one solid plate (a run dock, a toolbar). It centres in the visible area: a block with a side
   *  panel sets `--canvas-panel` (the panel's width) and, to nudge the plate, `--canvas-dock-shift`. */
  dock?: ReactNode;
  /** What a fit frames: the nodes (`content`, default), the whole world, or
   *  the nodes' `width` with their top pinned under the top inset (a page
   *  frame, read from the top). */
  fitTo?: 'content' | 'world' | 'width';
  /** Zoom controls bottom-start (− 100% + fit). Default true. */
  zoomControls?: boolean;
  /** A minimap bottom-end with the view frame. Default false. */
  minimap?: boolean;
  /** Links the minimap draws, between `data-canvas-node` keys. */
  minimapLinks?: CanvasMinimapLink[];
  /** Room left around the world when it fits, in px. */
  insets?: Partial<CanvasInsets>;
  /** Zoom range. Default 0.4 to 1.6; a fit never goes above 1. */
  minZoom?: number;
  maxZoom?: number;
  /** Drag the background to pan. Default true. */
  pannable?: boolean;
  /** A click on the background (no drag). */
  onBackgroundClick?: () => void;
  /** Accessible name. Default "Canvas. Drag to pan, ⌘ and scroll to zoom." */
  label?: string;
}

// World geometry in px (the camera maths is in world units, not CSS).
const ZOOM_STEP = 1.2;
const DEFAULT_INSETS: CanvasInsets = { top: 36, right: 48, bottom: 64, left: 48 };
const isMac = () => typeof navigator !== 'undefined' && /Mac|iP(hone|ad)/.test(navigator.platform);

/**
 * Canvas — the dotted surface nodes sit on. The world (`width` × `height` px)
 * pans when you drag the background and zooms at the pointer with Ctrl/⌘ +
 * scroll; it fits itself to the view until you move it. Zoom controls sit
 * bottom-start, an optional minimap bottom-end, a `dock` bottom-centre: all on
 * the same solid plate. Put CanvasNodes and a BranchRail inside; put floating
 * parts in `overlay`.
 */
export const Canvas = forwardRef<CanvasHandle, CanvasProps>(
  (
    {
      width,
      height,
      children,
      overlay,
      dock,
      fitTo = 'content',
      zoomControls = true,
      minimap = false,
      minimapLinks,
      insets,
      minZoom = 0.4,
      maxZoom = 1.6,
      pannable = true,
      onBackgroundClick,
      label,
      className,
      style,
      onPointerDown: onPointerDownProp,
      onPointerMove: onPointerMoveProp,
      ...rest
    },
    ref,
  ) => {
    const t = useMessages(enGeneralCanvas);
    const root = useRef<HTMLDivElement | null>(null);
    const world = useRef<HTMLDivElement | null>(null);
    const cam = useRef<CanvasCamera>({ x: 0, y: 0, scale: 1 });
    const user = useRef(false);
    const anim = useRef(0);
    const [camera, setCam] = useState<CanvasCamera>(cam.current);
    const [mini, setMini] = useState<CanvasMinimapShape | null>(null);
    const [panning, setPanning] = useState(false);
    const room: CanvasInsets = { ...DEFAULT_INSETS, ...insets };
    const roomKey = `${room.top},${room.right},${room.bottom},${room.left}`;

    const apply = useCallback((c: CanvasCamera) => {
      cam.current = c;
      setCam(c);
    }, []);
    const setCamera = useCallback(
      (to: CanvasCamera, animate = true) => {
        cancelAnimationFrame(anim.current);
        if (!animate || prefersReducedMotion()) {
          apply(to);
          return;
        }
        const from = cam.current;
        const at = performance.now();
        const span = motionMs(root.current, 'slowest') || 1;
        const ease = motionEaseFn(root.current);
        const step = (now: number) => {
          const k = Math.min(1, (now - at) / span);
          apply(mixCanvasCamera(from, to, ease(k)));
          if (k < 1) anim.current = requestAnimationFrame(step);
        };
        anim.current = requestAnimationFrame(step);
      },
      [apply],
    );
    const fit = useCallback(
      (animate = true) => {
        const el = root.current;
        const w = world.current;
        if (!el || !w || !el.clientWidth) return;
        const b = (fitTo !== 'world' ? boundsOfNodes(measureCanvasNodes(w)) : null) ?? { x0: 0, y0: 0, x1: width, y1: height };
        user.current = false;
        setCamera(
          fitTo === 'width' ? fitCanvasWidth(b, el.clientWidth, room, minZoom, 1) : fitCanvasCamera(b, el.clientWidth, el.clientHeight, room, minZoom, 1),
          animate,
        );
      },
      // roomKey stands in for room
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [setCamera, width, height, roomKey, minZoom, fitTo],
    );
    const zoomBy = (factor: number, px?: number, py?: number) => {
      const el = root.current;
      if (!el) return;
      user.current = true;
      setCamera(zoomCanvasAt(cam.current, factor, px ?? el.clientWidth / 2, py ?? el.clientHeight / 2, minZoom, maxZoom));
    };
    // A camera set from outside is a deliberate move: auto-fit stops until the next fit().
    useImperativeHandle(
      ref,
      () => ({
        fit,
        getCamera: () => cam.current,
        setCamera: (to: CanvasCamera, animate?: boolean) => {
          user.current = true;
          setCamera(to, animate);
        },
        toWorld: (cx: number, cy: number) => ctx.current.toWorld(cx, cy),
        root: root.current,
      }),
      [fit, setCamera],
    );

    // Fit on mount, then whenever the view or the room changes, until the user moves the camera.
    useIsomorphicLayoutEffect(() => {
      fit(false);
    }, []);
    useEffect(() => {
      if (!user.current) fit(true);
    }, [roomKey, fit]);
    useEffect(() => {
      const el = root.current;
      if (!el || typeof ResizeObserver === 'undefined') return;
      const ro = new ResizeObserver(() => {
        if (!user.current) fit(false);
      });
      ro.observe(el);
      return () => ro.disconnect();
    }, [fit]);
    useEffect(() => () => cancelAnimationFrame(anim.current), []);

    // Ctrl/⌘ + scroll zooms at the pointer (a native listener, so it can stop the page zooming).
    useEffect(() => {
      const el = root.current;
      if (!el) return;
      const onWheel = (e: WheelEvent) => {
        if (!(e.ctrlKey || e.metaKey)) return;
        e.preventDefault();
        const r = el.getBoundingClientRect();
        user.current = true;
        cancelAnimationFrame(anim.current);
        apply(zoomCanvasAt(cam.current, Math.exp(-e.deltaY * 0.0035), e.clientX - r.left, e.clientY - r.top, minZoom, maxZoom));
      };
      el.addEventListener('wheel', onWheel, { passive: false });
      return () => el.removeEventListener('wheel', onWheel);
    }, [apply, minZoom, maxZoom]);

    // The minimap follows the nodes and the camera.
    const miniLinksKey = JSON.stringify(minimapLinks ?? []);
    useIsomorphicLayoutEffect(() => {
      if (!minimap) return;
      const el = root.current;
      const w = world.current;
      if (!el || !w) return;
      const next = canvasMinimap(measureCanvasNodes(w), minimapLinks ?? [], camera, el.clientWidth, el.clientHeight, CANVAS_MINIMAP.w, CANVAS_MINIMAP.h);
      setMini((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next));
    });
    useEffect(() => {
      const w = world.current;
      if (!minimap || !w || typeof MutationObserver === 'undefined') return;
      let raf = 0;
      const again = () => {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => setCam({ ...cam.current }));
      };
      const mo = new MutationObserver(again);
      mo.observe(w, { subtree: true, attributes: true, attributeFilter: ['style', 'data-state'] });
      return () => {
        mo.disconnect();
        cancelAnimationFrame(raf);
      };
    }, [minimap, miniLinksKey]);

    // Drag the background to pan; a click without a drag is a background click.
    const drag = useRef<{ id: number; sx: number; sy: number; cx: number; cy: number; moved: boolean } | null>(null);
    const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
      onPointerDownProp?.(e);
      if (e.defaultPrevented || e.button !== 0) return;
      const target = e.target as HTMLElement;
      if (target.closest('[data-canvas-node], [data-canvas-float], [data-rail-hit], button, a, input, textarea, [role="button"]')) return;
      drag.current = { id: e.pointerId, sx: e.clientX, sy: e.clientY, cx: cam.current.x, cy: cam.current.y, moved: false };
      e.currentTarget.setPointerCapture?.(e.pointerId);
    };
    const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
      onPointerMoveProp?.(e);
      const d = drag.current;
      if (!d || d.id !== e.pointerId) return;
      const dx = e.clientX - d.sx;
      const dy = e.clientY - d.sy;
      if (!d.moved && Math.hypot(dx, dy) < 4) return;
      if (!pannable) return;
      if (!d.moved) {
        d.moved = true;
        setPanning(true);
      }
      user.current = true;
      cancelAnimationFrame(anim.current);
      apply({ ...cam.current, x: d.cx + dx, y: d.cy + dy });
    };
    const endDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
      const d = drag.current;
      if (!d || d.id !== e.pointerId) return;
      drag.current = null;
      setPanning(false);
      if (!d.moved) onBackgroundClick?.();
    };

    const ctx = useRef<CanvasContextValue>({
      getScale: () => cam.current.scale,
      toWorld: (cx, cy) => {
        const r = root.current?.getBoundingClientRect();
        const c = cam.current;
        return { x: (cx - (r?.left ?? 0) - c.x) / c.scale, y: (cy - (r?.top ?? 0) - c.y) / c.scale };
      },
    });

    const onMiniClick = (e: { clientX: number; clientY: number; detail: number; currentTarget: Element }) => {
      const el = root.current;
      if (!mini || !el) return;
      // Enter or Space on the focused minimap (no pointer): fit the world.
      if (e.detail === 0) return fit(true);
      const r = e.currentTarget.getBoundingClientRect();
      const wx = (e.clientX - r.left - mini.ox) / mini.scale;
      const wy = (e.clientY - r.top - mini.oy) / mini.scale;
      user.current = true;
      setCamera({ scale: cam.current.scale, x: el.clientWidth / 2 - wx * cam.current.scale, y: el.clientHeight / 2 - wy * cam.current.scale });
    };

    const grid = CANVAS_GRID * camera.scale;
    return (
      <CanvasContext.Provider value={ctx.current}>
        <div
          ref={root}
          className={clsx(styles.root, className)}
          role="application"
          aria-label={label ?? t('general.canvas.label', { mod: isMac() ? '⌘' : 'Ctrl' })}
          data-panning={panning ? '' : undefined}
          data-pannable={pannable ? undefined : 'false'}
          style={{
            ['--canvas-grid' as string]: `${grid.toFixed(2)}px`,
            ['--canvas-gx' as string]: `${camera.x.toFixed(1)}px`,
            ['--canvas-gy' as string]: `${camera.y.toFixed(1)}px`,
            ...style,
          }}
          {...rest}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        >
          <div
            ref={world}
            className={styles.world}
            data-canvas-world=""
            style={{ width, height, transform: `translate(${camera.x.toFixed(1)}px, ${camera.y.toFixed(1)}px) scale(${camera.scale.toFixed(4)})` }}
          >
            {children}
          </div>
          {overlay}
          {dock != null && (
            <div className={styles.dock}>
              <div className={clsx(styles.plate, styles.dockPlate)} data-canvas-float="">
                {dock}
              </div>
            </div>
          )}
          {zoomControls && (
            <div className={clsx(styles.plate, styles.zoom)} role="group" aria-label={t('general.canvas.zoom')} data-canvas-float="">
              <TooltipTrigger content={t('general.canvas.zoomOut')} side="top">
                <IconButton look="tertiary" intent="neutral" size="2xs" icon={iconMinus} aria-label={t('general.canvas.zoomOut')} onClick={() => zoomBy(1 / ZOOM_STEP)} />
              </TooltipTrigger>
              <TooltipTrigger content={t('general.canvas.resetZoom', { value: `${Math.round(camera.scale * 100)}%` })} side="top">
                <FlatButton
                  className={styles.zoomValue}
                  variant="tertiary"
                  intent="neutral"
                  size="2xs"
                  leftIcon={false}
                  rightIcon={false}
                  aria-label={t('general.canvas.resetZoom', { value: `${Math.round(camera.scale * 100)}%` })}
                  onClick={() => zoomBy(1 / cam.current.scale)}
                >
                  {Math.round(camera.scale * 100)}%
                </FlatButton>
              </TooltipTrigger>
              <TooltipTrigger content={t('general.canvas.zoomIn')} side="top">
                <IconButton look="tertiary" intent="neutral" size="2xs" icon={iconPlus} aria-label={t('general.canvas.zoomIn')} onClick={() => zoomBy(ZOOM_STEP)} />
              </TooltipTrigger>
              <Divider className={styles.sep} orientation="vertical" />
              <TooltipTrigger content={t('general.canvas.fit')} side="top">
                <IconButton look="tertiary" intent="neutral" size="2xs" icon={iconMaximize} aria-label={t('general.canvas.fit')} onClick={() => fit(true)} />
              </TooltipTrigger>
            </div>
          )}
          {minimap && (
            <TooltipTrigger content={t('general.canvas.minimap')} side="top" wrapperClassName={styles.minimapSlot}>
            <IconButton
              unstyled
              type="button"
              className={clsx(styles.plate, styles.minimap)}
              style={{ ['--canvas-mini-w' as string]: `${CANVAS_MINIMAP.w}px`, ['--canvas-mini-h' as string]: `${CANVAS_MINIMAP.h}px` }}
              aria-label={t('general.canvas.minimap')}
              data-canvas-float=""
              data-hidden={mini ? undefined : ''}
              onClick={onMiniClick}
            >
              {mini && (
                <svg viewBox={`0 0 ${CANVAS_MINIMAP.w} ${CANVAS_MINIMAP.h}`} aria-hidden="true" focusable="false">
                  {mini.links.map((l) => (
                    <path key={l.key} className={styles.mLink} d={l.d} data-state={l.state} />
                  ))}
                  {mini.nodes.map((n) => (
                    <rect key={n.key} className={styles.mNode} x={n.x} y={n.y} width={n.w} height={n.h} rx={n.r} data-state={n.state} />
                  ))}
                  <rect
                    className={styles.mFrame}
                    x={mini.frame.x + 0.5}
                    y={mini.frame.y + 0.5}
                    width={Math.max(mini.frame.w - 1, 4)}
                    height={Math.max(mini.frame.h - 1, 4)}
                    rx={4}
                    data-off={mini.all ? '' : undefined}
                  />
                </svg>
              )}
            </IconButton>
            </TooltipTrigger>
          )}
        </div>
      </CanvasContext.Provider>
    );
  },
);
Canvas.displayName = 'Canvas';
