import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { iconLoaderTimer } from '@orvain/icons';
import type { IconProps } from '../Icon';
import { IconBase } from '../Icon/IconBase';
import styles from '@orvain/styles/components/Spinner/SpinnerInline.module.css';

/** The five "busy, no number" shapes. */
export type SpinnerShape = 'line' | 'dots' | 'ring' | 'arc' | 'stopwatch';
/** The shapes, plus `icon` (the former name of `stopwatch`). */
export type SpinnerInlineType = SpinnerShape | 'icon';
/** Side of a spinner shape, in px. Dots are a quarter of it. */
export type SpinnerInlineSize = 8 | 12 | 14 | 16 | 18 | 20 | 24 | 40;
/** Colour of a spinner shape: `brand` (Brand/Content/Default) or `inherit` (the text colour). */
export type SpinnerTone = 'brand' | 'inherit';

/** The eight spokes of `line` (a 48-unit box): one lit, the rest the track. */
const SPOKES = Array.from({ length: 8 }, (_, i) => i);
/** The lit spoke: i=6 → rotate(270deg) → nine o'clock (Figma 7112:24361). */
const LINE_HEAD = 6;

/** Internal: the shapes that `Spinner` renders. Light consumers (FlatButton, blocks) import it
 *  directly so they skip the legacy loader types; they keep `tone="inherit"` (the default here). */
export interface SpinnerInlineProps extends HTMLAttributes<HTMLSpanElement> {
  type: SpinnerInlineType;
  size?: SpinnerInlineSize;
  track?: boolean;
  /** Default `inherit` (the text colour); `Spinner` passes `brand`. */
  tone?: SpinnerTone;
  /** Names the status; ignored with `aria-hidden`. */
  label?: string | undefined;
  /** `stopwatch`: the glyph that turns (default the timer). */
  swapIcon?: ReactNode;
  /** `stopwatch`: overrides forwarded to the default timer glyph. */
  iconProps?: Partial<IconProps> | undefined;
}

export const SpinnerInline = forwardRef<HTMLSpanElement, SpinnerInlineProps>(
  ({ type, size = 16, track = false, tone = 'inherit', label, swapIcon, iconProps, className, 'aria-label': ariaLabel, ...rest }, ref) => {
    const hidden = rest['aria-hidden'] === true || rest['aria-hidden'] === 'true';
    const shape: SpinnerShape = type === 'icon' ? 'stopwatch' : type;
    return (
      <span
        ref={ref}
        className={clsx(styles.inline, shape === 'dots' && styles['type-dots'], track && styles.track, className)}
        {...(hidden ? {} : { role: 'status', 'aria-live': 'polite' as const, 'aria-label': ariaLabel ?? label })}
        data-type={type}
        data-shape={shape}
        data-size={size}
        data-tone={tone}
        {...rest}
      >
        {shape === 'line' && (
          <svg className={styles.lineSvg} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
            {SPOKES.map((i) => (
              <rect
                key={i}
                className={i === LINE_HEAD ? styles.lineHead : styles.lineSpoke}
                x={22}
                y={0}
                width={4}
                height={12}
                rx={2}
                transform={`rotate(${i * 45} 24 24)`}
              />
            ))}
          </svg>
        )}
        {shape === 'ring' && <span className={styles.ringShape} aria-hidden="true" />}
        {shape === 'arc' && (
          <svg className={styles.arcSvg} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            {track && <circle className={styles.arcTrack} cx={12} cy={12} r={9} />}
            <circle className={styles.arcHead} cx={12} cy={12} r={9} pathLength={100} transform="rotate(-90 12 12)" />
          </svg>
        )}
        {shape === 'dots' && [0, 1, 2].map((i) => <span key={i} className={styles.dot} aria-hidden="true" />)}
        {shape === 'stopwatch' && (
          <span className={styles.iconSpin} aria-hidden="true">
            {swapIcon ?? <IconBase icon={iconLoaderTimer} size={size} {...iconProps} />}
          </span>
        )}
      </span>
    );
  },
);

SpinnerInline.displayName = 'SpinnerInline';
