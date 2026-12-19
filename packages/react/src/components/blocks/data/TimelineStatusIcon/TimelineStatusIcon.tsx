import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { iconAlertTriangle, iconMinus, iconTimelineCancel, iconTimelineTick, type IconSource } from '@orvain/icons';
import { IconBase } from '../../../Icon/IconBase';
import styles from '@orvain/styles/components/blocks/data/TimelineStatusIcon/TimelineStatusIcon.module.css';

/** Figma "State" axis of Timeline Progress Icons. `active` is the current step, `success` a done one,
 *  `in-progress` the warning look. */
export type TimelineStatusIconState =
  | 'empty'
  | 'default'
  | 'active'
  | 'in-progress'
  | 'error'
  | 'success'
  | 'cancelled';
/** Look of the tile: `border` (default) is a surface tile with a hairline edge where the state calls for one;
 *  `soft` drops every stroke and fills the tile with the softer surface.
 *  `tint` is the old name of `soft` and `solid` is mapped to it too (the solid fill is gone). */
export type TimelineStatusIconAppearance = 'border' | 'soft' | 'tint' | 'solid';

/** Node shape: the Figma `circle` or a rounded `square` (Timeline Events). */
export type TimelineStatusIconShape = 'circle' | 'square';
/** Node size: `md` 32px with a 16px glyph (Figma) or `sm` 24px with a 14px glyph. */
export type TimelineStatusIconSize = 'sm' | 'md';

export interface TimelineStatusIconProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** Figma "State". Default `empty` (the Figma default variant). */
  state?: TimelineStatusIconState;
  /** Look of the tile. Default `border`. */
  appearance?: TimelineStatusIconAppearance;
  /** The glyph drawn in the node. There is no default glyph: without an icon (and without children)
   *  the node is empty, and the current (`active`) node draws a small neutral centre mark. */
  icon?: IconSource | undefined;
  /** Spoken status. When set the icon is `role="img"` with this name;
   *  otherwise it is decorative (`aria-hidden`). */
  statusLabel?: string | undefined;
  /** Default `circle`. */
  shape?: TimelineStatusIconShape;
  /** Default `md`. */
  size?: TimelineStatusIconSize;
  /** A free node: an avatar or a logo tile drawn in place of the glyph. */
  children?: ReactNode;
}

const STATE_CLASS: Record<TimelineStatusIconState, string | undefined> = {
  empty: undefined,
  default: undefined,
  active: styles.active,
  'in-progress': styles.inProgress,
  error: styles.error,
  success: styles.success,
  cancelled: styles.cancelled,
};

/** Without an icon, a state that carries meaning still shows its glyph, so colour is never the only signal. */
const STATE_GLYPH: Partial<Record<TimelineStatusIconState, IconSource>> = {
  success: iconTimelineTick,
  error: iconTimelineCancel,
  'in-progress': iconAlertTriangle,
  cancelled: iconMinus,
};

/** Figma "Timeline Progress Icons" (7235:16164): the node of the Timeline family, set by props only. */
export const TimelineStatusIcon = forwardRef<HTMLSpanElement, TimelineStatusIconProps>(
  (
    {
      state = 'empty',
      appearance = 'border',
      icon,
      statusLabel,
      shape = 'circle',
      size = 'md',
      children,
      className,
      ...rest
    },
    ref,
  ) => (
    <span
      ref={ref}
      role={statusLabel ? 'img' : undefined}
      aria-label={statusLabel || undefined}
      aria-hidden={statusLabel ? undefined : true}
      className={clsx(
        styles.root,
        appearance !== 'border' && styles.soft,
        STATE_CLASS[state],
        shape === 'square' && styles.square,
        size === 'sm' && styles.sm,
        children != null && styles.slot,
        className,
      )}
      {...rest}
    >
      {children != null ? (
        children
      ) : (icon ?? STATE_GLYPH[state]) ? (
        <IconBase icon={(icon ?? STATE_GLYPH[state]) as IconSource} size={size === 'sm' ? 14 : 16} aria-hidden="true" />
      ) : state === 'active' ? (
        <span className={styles.mark} />
      ) : null}
    </span>
  ),
);
TimelineStatusIcon.displayName = 'TimelineStatusIcon';
