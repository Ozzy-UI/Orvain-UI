import { forwardRef, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { IconBase } from '../Icon/IconBase';
import { iconDropletBlend } from '@orvain/icons';
import styles from '@orvain/styles/components/ProgressTrack/ProgressTrack.module.css';

/** Figma Type 01 to 05. */
export type ProgressTrackVariant = 'segments' | 'stripes' | 'marker' | 'droplet' | 'steps';
export type ProgressTrackTone = 'success' | 'warning' | 'error';

export interface ProgressTrackProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'role' | 'children'> {
  /** Figma "Type": 01 segments, 02 stripes, 03 marker, 04 droplet, 05 steps. */
  variant?: ProgressTrackVariant;
  /** Progress in percent, 0 to 100. Clamped. Figma states: Empty 0, Entry about 20, Half about 55, Full 100. */
  value?: number;
  /** Fill colour of the segments and stripes variants. Figma draws success. */
  tone?: ProgressTrackTone;
  /** Droplet variant: replaces the icon in the thumb (Figma swapIcon). */
  icon?: ReactNode;
  /** Hide from assistive tech (use when a parent exposes the value). */
  decorative?: boolean;
}

const SEGMENT_COUNT = 20;
const STEP_COUNT = 5;

const clamp = (n: number): number => (Number.isFinite(n) ? Math.min(100, Math.max(0, n)) : 0);

const VARIANT_CLASS: Record<ProgressTrackVariant, string | undefined> = {
  segments: styles.segments,
  stripes: styles.stripes,
  marker: styles.marker,
  droplet: styles.droplet,
  steps: styles.steps,
};

const TONE_CLASS: Record<ProgressTrackTone, string | undefined> = {
  success: undefined,
  warning: styles.toneWarning,
  error: styles.toneError,
};

export const ProgressTrack = forwardRef<HTMLDivElement, ProgressTrackProps>(
  (
    {
      variant = 'segments',
      value = 0,
      tone = 'success',
      icon,
      'aria-label': ariaLabel,
      decorative = false,
      className,
      style,
      ...rest
    },
    ref,
  ) => {
    const v = clamp(value);
    const vars = { '--pbi-value': v } as CSSProperties;
    const a11y = decorative
      ? { 'aria-hidden': true as const }
      : {
          role: 'progressbar' as const,
          'aria-valuenow': v,
          'aria-valuemin': 0,
          'aria-valuemax': 100,
          'aria-label': ariaLabel,
        };

    let body: ReactNode = null;
    if (variant === 'segments') {
      const lit = Math.round((v / 100) * SEGMENT_COUNT);
      body = Array.from({ length: SEGMENT_COUNT }, (_, i) => (
        <span key={i} className={clsx(styles.segment, i < lit && styles.segmentOn)} />
      ));
    } else if (v > 0 && variant === 'stripes') {
      body = <div className={styles.fill} />;
    } else if (v > 0 && variant === 'marker') {
      body = (
        <div className={styles.fill}>
          <span className={styles.markerBar} />
        </div>
      );
    } else if (v > 0 && variant === 'droplet') {
      body = (
        <div className={styles.fill}>
          <span className={styles.tile}>
            {icon ?? <IconBase icon={iconDropletBlend} size={20} strokeWidth={1.5} aria-hidden="true" />}
          </span>
        </div>
      );
    } else if (variant === 'steps') {
      const first = 4.01;
      const last = 100 - 3.68;
      body = (
        <>
          {v > 0 && (
            <div className={styles.fill}>
              <span className={styles.thumb} />
            </div>
          )}
          <div className={styles.dots}>
            {Array.from({ length: STEP_COUNT }, (_, i) => {
              const at = first + ((last - first) * i) / (STEP_COUNT - 1);
              return <span key={i} className={clsx(styles.dot, at < v && styles.dotPassed)} />;
            })}
          </div>
        </>
      );
    }

    return (
      <div
        ref={ref}
        {...a11y}
        data-variant={variant}
        className={clsx(styles.root, VARIANT_CLASS[variant], TONE_CLASS[tone], className)}
        style={{ ...vars, ...style }}
        {...rest}
      >
        {body}
      </div>
    );
  },
);

ProgressTrack.displayName = 'ProgressTrack';
