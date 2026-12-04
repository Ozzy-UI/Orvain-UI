import { forwardRef, type CSSProperties, type HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import shimmer from '@orvain/styles/internal/Shimmer.module.css';
import styles from '@orvain/styles/components/Skeleton/Skeleton.module.css';
import { skeletonLength, skeletonLines, skeletonRadius } from '@orvain/utils';

/** Figma "Intent" axis — Text / Double Text / Avatar / Card layouts. */
export type SkeletonIntent = 'text' | 'doubleText' | 'avatar' | 'card';

/** Figma "Size" axis — Lg / Md / Sm. */
export type SkeletonSize = 'lg' | 'md' | 'sm';

/** Code-only bare shapes: text bars, a disc or a box. */
export type SkeletonShape = 'text' | 'circle' | 'rect';

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  /** Figma "Intent" axis — layout / composition. Ignored when `shape` is set. */
  intent?: SkeletonIntent;
  /**
   * Figma "Size" axis — bar height / avatar Ø / gaps / card height.
   * When unset, the size follows the nearest container (`container-type:
   * inline-size`): lg, md under 1024px, sm under 768px; lg with no container.
   */
  size?: SkeletonSize;
  /**
   * One bare placeholder shape instead of the `intent` layout (code only):
   * `text` bars (see `lines`), a `circle` or a `rect` box.
   */
  shape?: SkeletonShape;
  /** Width: px number or any CSS length. Default 256px (intent), 100% (text, rect), the size's avatar Ø (circle, = diameter). */
  width?: number | string;
  /** Bar height (`shape="text"` or `intent="text"`) or box height (`shape="rect"`, default 100%): px number or CSS length. */
  height?: number | string;
  /** Number of text bars (`shape="text"` or `intent="text"`); with more than one the last is shorter. Default 1. */
  lines?: number;
  /** Corner radius: px number (follows the corner scale) or CSS length. Default: the bar radius, full for circles. */
  radius?: number | string;
  /** A resting placeholder with no shimmer: a stand-in for content that is not loading (a mock page under a demo). Default false. */
  still?: boolean;
}

const SIZE_CLASS: Record<SkeletonSize, string | undefined> = {
  lg: styles['size-lg'],
  md: styles['size-md'],
  sm: styles['size-sm'],
};

const INTENT_CLASS: Record<SkeletonIntent, string | undefined> = {
  text:       styles['intent-text'],
  doubleText: styles['intent-doubleText'],
  avatar:     styles['intent-avatar'],
  card:       styles['intent-card'],
};

const SHAPE_CLASS: Record<SkeletonShape, string | undefined> = {
  text:   styles['shape-text'],
  circle: styles['shape-circle'],
  rect:   styles['shape-rect'],
};

/**
 * Skeleton — the library's loading placeholder: purely presentational.
 * Marked `aria-hidden` and `role="presentation"` so screen-readers
 * skip the visual fill; the consumer should announce the loading
 * state on the surrounding container (e.g. `aria-busy="true"`).
 * Every shape carries the shared Shimmer sweep (static fill under
 * reduced motion). The fill is `--orvain-skeleton-color-fill`.
 */
export const Skeleton = forwardRef<HTMLDivElement, SkeletonProps>(
  ({ intent = 'text', size, shape, width, height, lines = 1, radius, still = false, className, style, ...rest }, ref) => {
    const sweep = still ? undefined : shimmer.sweep;
    const textBars = shape === 'text' || (!shape && intent === 'text');
    const count = textBars ? skeletonLines(lines) : 1;
    const vars: Record<string, string> = {};
    const w = skeletonLength(width);
    const h = skeletonLength(height);
    const r = skeletonRadius(radius);
    if (w) vars['--skl-width'] = w;
    if (h && (textBars || shape === 'rect')) vars['--skl-h'] = h;
    if (r) vars['--skl-radius'] = r;

    const bars = Array.from({ length: count }, (_, i) => (
      <div key={i} className={clsx(styles.bar, count > 1 && i === count - 1 && styles.lastLine, sweep)} />
    ));

    const showAvatarOrCardBlock = intent === 'avatar' || intent === 'card';
    const showTrailingBar = intent !== 'text';

    const trailingBar = showTrailingBar && (
      <div className={styles.bottom}>
        <div className={clsx(styles.bar, sweep)} />
      </div>
    );

    return (
      <div
        ref={ref}
        role="presentation"
        aria-hidden="true"
        className={clsx(
          styles.root,
          shape ? SHAPE_CLASS[shape] : INTENT_CLASS[intent],
          shape && shape !== 'text' && sweep,
          size && SIZE_CLASS[size],
          className,
        )}
        data-intent={shape ? undefined : intent}
        data-shape={shape}
        data-size={size}
        style={{ ...(vars as CSSProperties), ...style }}
        {...rest}
      >
        {shape ? (
          shape === 'text' ? bars : null
        ) : (
          <>
            {/* intent=text: `lines` bars. intent=doubleText: a top-level bar. */}
            {intent === 'text' && bars}
            {intent === 'doubleText' && <div className={clsx(styles.bar, sweep)} />}

            {/* intent=avatar: circle leading the row. intent=card: image-area block. */}
            {intent === 'avatar' && <div className={clsx(styles.circle, sweep)} />}
            {intent === 'card' && <div className={clsx(styles.block, sweep)} />}

            {/* intent=avatar / card: a 2-line text column (first bar + trailing bar). */}
            {showAvatarOrCardBlock && (
              <div className={styles.textCol}>
                <div className={clsx(styles.bar, sweep)} />
                {trailingBar}
              </div>
            )}

            {/* intent=doubleText: trailing bar lives directly under root. */}
            {intent === 'doubleText' && trailingBar}
          </>
        )}
      </div>
    );
  },
);

Skeleton.displayName = 'Skeleton';
