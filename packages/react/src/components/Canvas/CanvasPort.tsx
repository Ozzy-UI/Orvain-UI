import { forwardRef, type HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/Canvas/CanvasPort.module.css';

/** Logical sides: `start` / `end` flip in right-to-left. The four corners are for a frame's resize handles. */
export type CanvasPortSide = 'top' | 'bottom' | 'start' | 'end' | 'top-start' | 'top-end' | 'bottom-start' | 'bottom-end';
/** What the shape says: a circle for text, a rounded square for data, a diamond for an image. */
export type CanvasPortShape = 'circle' | 'square' | 'diamond';
/** `dim` while another type is being wired, `fit` when a dragged wire may land
 *  here, `near` when it will, `lit` for the ends of a hovered wire. */
export type CanvasPortMode = 'dim' | 'fit' | 'near' | 'lit';

export interface CanvasPortProps extends HTMLAttributes<HTMLSpanElement> {
  /** Which edge (or corner) of its row, card or selection it sits on. */
  side: CanvasPortSide;
  /** Default `circle`. */
  shape?: CanvasPortShape;
  /** `ink` draws the ring in ink (a frame's resize handle). Default `default`. */
  tone?: 'default' | 'ink';
  /** A wire is attached: ink fill. */
  wired?: boolean;
  /** Work has passed through it: ink fill. */
  reached?: boolean;
  /** Not drawn (a step's free port until it is wired). */
  concealed?: boolean;
  mode?: CanvasPortMode;
  /** `fire` as data leaves, `got` as it arrives: the port fades in from ink. Replays when it changes. */
  pulse?: 'fire' | 'got' | null;
  /** Wires start here: the cursor turns into a crosshair and the hit area grows. */
  interactive?: boolean;
}

/**
 * CanvasPort — the one handle part: a port on a node edge (CanvasNode.Port wraps
 * it) and a resize handle on a frame's selection (CanvasFrame). Shape is its
 * type, side is logical, colour and fill are its only states.
 */
export const CanvasPort = forwardRef<HTMLSpanElement, CanvasPortProps>(
  ({ side, shape = 'circle', tone = 'default', wired = false, reached = false, concealed = false, mode, pulse, interactive = false, className, ...rest }, ref) => (
    <span
      ref={ref}
      className={clsx(styles.port, className)}
      data-side={side}
      data-shape={shape}
      data-tone={tone === 'ink' ? 'ink' : undefined}
      data-wired={wired ? '' : undefined}
      data-reached={reached ? '' : undefined}
      data-hidden={concealed ? '' : undefined}
      data-mode={mode}
      data-pulse={pulse ?? undefined}
      data-interactive={interactive ? '' : undefined}
      aria-hidden="true"
      {...rest}
    />
  ),
);
CanvasPort.displayName = 'CanvasPort';
