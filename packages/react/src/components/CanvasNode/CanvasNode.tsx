import {
  forwardRef,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';
import { clsx } from 'clsx';
import { snapToGrid } from '@orvain/utils';
import { Alert } from '../Alert';
import { useCanvas } from '../Canvas';
import { StatusIcon, type StatusIconStatus } from '../StatusIcon';
import { useIsomorphicLayoutEffect } from '../../internal/useIsomorphicLayoutEffect';
import { CanvasNodePort } from './CanvasNodePort';
import styles from '@orvain/styles/components/CanvasNode/CanvasNode.module.css';

export { CanvasNodePort } from './CanvasNodePort';
export type { CanvasNodePortProps, CanvasNodePortSide, CanvasNodePortMode } from './CanvasNodePort';

export type { CanvasPortType } from '@orvain/utils';
/** Where a step is in a run. It shows only by the StatusIcon (and the Banner tab): the card keeps its hairline. */
export type CanvasNodeState = 'idle' | 'running' | 'waiting' | 'failed' | 'done' | 'skipped';
export type CanvasNodeShape = 'card' | 'pill';
export type CanvasNodeAnchor = 'start' | 'center';

export interface CanvasNodeTab {
  /** `warning` or `error`: the Banner's intent (its icon carries the tone). */
  tone: 'warning' | 'error';
  title: ReactNode;
  text?: ReactNode;
}

export interface CanvasNodeProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** The node's key: `data-canvas-node`, read by the Canvas fit and minimap. */
  nodeKey: string;
  /** Where it sits, in world units. */
  x: number;
  y: number;
  /** `start` (default): `x` is the left edge. `center`: `x` is the middle. */
  anchor?: CanvasNodeAnchor;
  /** Width in px. Default: the card's CSS width (a spacing-token calc); a pill fits its content. */
  width?: number;
  /** Default `card`. `pill` for triggers, conditions and entry points. */
  shape?: CanvasNodeShape;
  /** The app tile, AiMark star or glyph tile on the left of the header. */
  mark?: ReactNode;
  title: ReactNode;
  /** One muted line under the title (always muted: the state shows in the StatusIcon). */
  subtitle?: ReactNode;
  /** Small text right of the title (a time, the kind of trigger). */
  aside?: ReactNode;
  /** The one state prop: where the step is in a run. The StatusIcon on the right shows it (`idle` shows none). Default `idle`. */
  state?: CanvasNodeState;
  /** A 1px ink ring. */
  selected?: boolean;
  dimmed?: boolean;
  /** A Banner tab rising out of the top of the card. */
  tab?: CanvasNodeTab | null;
  /** After the title, inside the header (an output port). */
  headerEnd?: ReactNode;
  /** Under the body, full width. */
  footer?: ReactNode;
  /** Ports on the card's own edges (a step's in and out); ports on a row go in its children. */
  ports?: ReactNode;
  /** Drag the header to move the node; the position snaps to `snap` px. */
  draggable?: boolean;
  /** Snap step for dragging, in px. Default 10. */
  snap?: number;
  onMove?: (x: number, y: number) => void;
  /** Dragging starts or ends. */
  onDraggingChange?: (dragging: boolean) => void;
  /** A click (no drag) or Enter on the header. */
  onOpen?: () => void;
  /** Eases to a new position instead of jumping (a step making room). */
  animateMove?: boolean;
  children?: ReactNode;
}

/**
 * CanvasNode — one step on a Canvas: a radius-16 card with the lightest
 * hairline in every state, a 56px header (tile, title, one muted line,
 * StatusIcon) and a body. `state` shows only by the StatusIcon and, for a
 * failed or waiting step, the Banner tab rising out of the top. Put
 * CanvasNode.Port on any edge to wire it.
 */
const CanvasNodeBase = forwardRef<HTMLDivElement, CanvasNodeProps>(
  (
    {
      nodeKey,
      x,
      y,
      anchor = 'start',
      width,
      shape = 'card',
      mark,
      title,
      subtitle,
      aside,
      state = 'idle',
      selected = false,
      dimmed = false,
      tab,
      headerEnd,
      footer,
      ports,
      draggable = false,
      snap = 10,
      onMove,
      onDraggingChange,
      onOpen,
      animateMove = false,
      className,
      style,
      children,
      ...rest
    },
    ref,
  ) => {
    const canvas = useCanvas();
    const card = useRef<HTMLDivElement | null>(null);
    const [dragging, setDragging] = useState(false);
    const [cardW, setCardW] = useState(0);
    const drag = useRef<{ id: number; sx: number; sy: number; nx: number; ny: number; moved: boolean } | null>(null);

    // A node centred on `x` needs its own width (a pill, or a card at the CSS default).
    useIsomorphicLayoutEffect(() => {
      const c = card.current;
      if (!c) return;
      const measure = () => setCardW(c.offsetWidth);
      measure();
      if (typeof ResizeObserver === 'undefined') return;
      const ro = new ResizeObserver(measure);
      ro.observe(c);
      return () => ro.disconnect();
    }, []);

    const shown: CanvasNodeState = state;
    const iconStatus: StatusIconStatus | undefined = state !== 'idle' ? state : undefined;

    const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
      if (e.button !== 0) return;
      if ((e.target as HTMLElement).closest('button, a, input, textarea, [data-canvas-port]')) return;
      drag.current = { id: e.pointerId, sx: e.clientX, sy: e.clientY, nx: x, ny: y, moved: false };
      e.currentTarget.setPointerCapture?.(e.pointerId);
    };
    const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
      const d = drag.current;
      if (!d || d.id !== e.pointerId) return;
      const dx = e.clientX - d.sx;
      const dy = e.clientY - d.sy;
      if (!d.moved && Math.hypot(dx, dy) < 4) return;
      if (!draggable || !onMove) return;
      if (!d.moved) {
        d.moved = true;
        setDragging(true);
        onDraggingChange?.(true);
      }
      const s = canvas?.getScale() ?? 1;
      onMove(snapToGrid(d.nx + dx / s, snap), snapToGrid(d.ny + dy / s, snap));
    };
    const onPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
      const d = drag.current;
      if (!d || d.id !== e.pointerId) return;
      drag.current = null;
      if (d.moved) {
        setDragging(false);
        onDraggingChange?.(false);
      } else onOpen?.();
    };
    const onKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
      if (onOpen && (e.key === 'Enter' || e.key === ' ') && e.target === e.currentTarget) {
        e.preventDefault();
        onOpen();
      }
    };
    const interactiveHead = !!onOpen || draggable;

    return (
      <div
        ref={ref}
        className={clsx(styles.root, className)}
        data-canvas-node={nodeKey}
        data-state={shown}
        data-shape={shape}
        data-selected={selected ? '' : undefined}
        data-dimmed={dimmed ? '' : undefined}
        data-dragging={dragging ? '' : undefined}
        data-moving={animateMove && !dragging ? '' : undefined}
        data-tab={tab ? tab.tone : undefined}
        style={{
          left: anchor === 'center' ? x - (shape !== 'pill' && width != null ? width : cardW) / 2 : x,
          top: y,
          width: shape === 'pill' ? undefined : width,
          ...style,
        }}
        {...rest}
      >
        {tab && (
          <div
            className={styles.tab}
            data-tone={tab.tone}
            {...(typeof tab.title === 'string' ? { title: typeof tab.text === 'string' ? `${tab.title} · ${tab.text}` : tab.title } : {})}
          >
            <Alert
              className={styles.banner}
              look="bar"
              intent={tab.tone}
              title={tab.title}
              description={tab.text != null}
              descriptionText={tab.text}
              linkButton={false}
              dismissIcon={false}
            />
          </div>
        )}
        <div ref={card} className={styles.card} data-canvas-card="">
          {/* A div acting as a button, on purpose: the header is the node's drag surface (pointer capture, snap) and
              may hold other controls (headerEnd, ports), which a real button cannot. Its focus ring is the DS one. */}
          <div
            className={styles.header}
            data-grab={draggable ? '' : undefined}
            data-open={onOpen && !draggable ? '' : undefined}
            role={interactiveHead ? 'button' : undefined}
            tabIndex={interactiveHead ? 0 : undefined}
            aria-pressed={interactiveHead && onOpen ? selected : undefined}
            onPointerDown={interactiveHead ? onPointerDown : undefined}
            onPointerMove={interactiveHead ? onPointerMove : undefined}
            onPointerUp={interactiveHead ? onPointerUp : undefined}
            onPointerCancel={interactiveHead ? onPointerUp : undefined}
            onKeyDown={interactiveHead ? onKeyDown : undefined}
          >
            {mark != null && <span className={styles.mark}>{mark}</span>}
            <span className={styles.titles}>
              <span className={styles.title}>{title}</span>
              {subtitle != null && shape !== 'pill' && <span className={styles.subtitle}>{subtitle}</span>}
            </span>
            {aside != null && <span className={styles.aside}>{aside}</span>}
            {iconStatus && (
              <span className={styles.status}>
                <StatusIcon status={iconStatus} />
              </span>
            )}
            {headerEnd}
          </div>
          {children != null && <div className={styles.body}>{children}</div>}
          {footer}
          {ports}
        </div>
      </div>
    );
  },
);
CanvasNodeBase.displayName = 'CanvasNode';

export const CanvasNode = Object.assign(CanvasNodeBase, { Port: CanvasNodePort });
