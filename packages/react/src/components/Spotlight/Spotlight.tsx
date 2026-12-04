import { forwardRef, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/Spotlight/Spotlight.module.css';

/** A box inside the spotlight's container, in px from its top-left corner. */
export interface SpotlightRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** The cut-out: a box with the target's own corner radius (px, or any CSS length). */
export interface SpotlightHole extends SpotlightRect {
  radius?: number | string | undefined;
}

export interface SpotlightProps extends HTMLAttributes<HTMLDivElement> {
  /** Shows the layer (it fades in and out). Defaults to false. */
  open?: boolean | undefined;
  /** The cut-out over the target. Without it nothing is dimmed. */
  hole?: SpotlightHole | null | undefined;
  /** The blurred panes round the hole. Defaults to the four bands that frame `hole` edge to edge. */
  veils?: readonly SpotlightRect[] | undefined;
  /** A ring pulses round the hole: the target waits to be used (a hands-on step). */
  pulse?: boolean | undefined;
  /** Moves without transitions (a first placement or a resize). */
  instant?: boolean | undefined;
  /** The tour card and anything else that rides on the layer. */
  children?: ReactNode;
}

const px = (v: number | string | undefined) => (typeof v === 'number' ? `${v}px` : v);
const box = (r: SpotlightRect): CSSProperties => ({ left: px(r.x), top: px(r.y), width: px(r.w), height: px(r.h) });

/** The four bands that frame a hole edge to edge (top, bottom, then the two sides). */
const frame = (h: SpotlightRect): CSSProperties[] => [
  { left: 0, top: 0, right: 0, height: px(h.y) },
  { left: 0, top: px(h.y + h.h), right: 0, bottom: 0 },
  { left: 0, top: px(h.y), width: px(h.x), height: px(h.h) },
  { left: px(h.x + h.w), top: px(h.y), right: 0, height: px(h.h) },
];

/**
 * Spotlight — the coach-mark layer of a tour. It fills its container (put it in a
 * positioned box: the app or stage the tour walks over), never the window. A hole
 * takes the target's shape and dims everything round it with the Modal Overlay
 * (overlay-heavy + a 5px blur), so the target stays bright and usable; a ring
 * pulses on a target that waits to be used. Hole and veils glide when the target
 * changes. Children (the tour card) fade with the layer.
 */
export const Spotlight = forwardRef<HTMLDivElement, SpotlightProps>(function Spotlight(
  { open = false, hole, veils, pulse = false, instant = false, className, children, ...rest },
  ref,
) {
  const holeStyle = hole ? { ...box(hole), borderRadius: px(hole.radius) } : undefined;
  const panes = veils ? veils.map(box) : hole ? frame(hole) : [];
  return (
    <div
      ref={ref}
      className={clsx(styles.root, className)}
      data-open={open || undefined}
      data-pulse={pulse || undefined}
      data-instant={instant || undefined}
      {...rest}
    >
      {panes.map((style, i) => <div key={i} className={styles.veil} style={style} />)}
      {holeStyle ? <div className={styles.hole} style={holeStyle} /> : null}
      {holeStyle ? <div className={styles.pulse} style={holeStyle} /> : null}
      {children}
    </div>
  );
});
Spotlight.displayName = 'Spotlight';
