import type { CSSProperties, ReactElement, ReactNode, SVGAttributes } from 'react';
import { progressRingFraction } from '@orvain/utils';
import styles from '@orvain/styles/components/ProgressRing/ProgressRing.module.css';
import { Text } from '../Text';

/** Arc colour: `brand` (default, ProgressBar's fill) or `ink` (the primary content colour). */
export type ProgressRingIntent = 'brand' | 'ink';

export interface ProgressRingProps extends Omit<SVGAttributes<SVGSVGElement>, 'children' | 'viewBox' | 'values'> {
  /** How far along, from 0 to `max`. Clamped for display. */
  value: number;
  /** The value of a full ring. Default 100; at 0 the ring shows empty. */
  max?: number;
  /** The svg box in user units (the viewBox side; with `half`, its width). Default 16. */
  size?: number;
  /** The circle's radius. Default: the box less the stroke, halved. */
  radius?: number;
  /** The arc's stroke. Default 2. */
  strokeWidth?: number;
  /** The track's stroke. Default the arc's. */
  trackWidth?: number;
  /** A half ring (a gauge): track and arc run over the top, from nine o'clock to three. The box is `size` wide and half as tall, plus half the stroke. */
  half?: boolean;
  /** Names the ring for assistive tech: it becomes a `progressbar` with `aria-valuenow`, `aria-valuemin` and `aria-valuemax`. Without it the ring is decorative (`aria-hidden`). */
  label?: string;
  /** With `label`: the value in words ("3 of 8 steps"), as `aria-valuetext`. */
  valueText?: string;
  /** Arc colour: `brand` (default, ProgressBar's fill) or `ink` (the primary content colour). `--progress-ring-value` wins over both. */
  intent?: ProgressRingIntent;
  /** Shows the rounded percentage centred over the ring (Text, numeric). The svg is then wrapped in a box of its size. Default false. */
  showValue?: boolean;
  /** Extra svg content in the same box, drawn over the arc (a stop square). */
  children?: ReactNode;
}

/**
 * ProgressRing — a track and a round-capped arc that fills with `value`, in the
 * brand colour (or `intent="ink"`), green once full; `showValue` centres the
 * percentage over it. `half` draws a gauge over the top. Decorative (`aria-hidden`)
 * unless it has a `label`, when it is a `progressbar`. Size it with CSS on the
 * svg (the arc starts at three o'clock: turn the svg to start elsewhere);
 * colour it with `--progress-ring-track`, `--progress-ring-value` and
 * `--progress-ring-complete`; time it with `--progress-ring-transition`.
 */
export function ProgressRing({ value, max = 100, size = 16, radius, strokeWidth = 2, trackWidth, half = false, label, valueText, intent = 'brand', showValue = false, children, className, ...rest }: ProgressRingProps) {
  const r = radius ?? (size - strokeWidth) / 2;
  const f = progressRingFraction(value, max);
  const cx = size / 2;
  const tw = trackWidth ?? strokeWidth;
  /** The inner hole as a fraction of the box: the value text is sized to fit it. */
  const hole = Math.max(0, (2 * r - Math.max(strokeWidth, tw)) / size);
  const a11y = label
    ? { role: 'progressbar', 'aria-label': label, 'aria-valuenow': Math.max(0, Math.min(max, value)), 'aria-valuemin': 0, 'aria-valuemax': max, 'aria-valuetext': valueText }
    : { 'aria-hidden': true as const };
  const tone = intent === 'ink' ? { 'data-intent': 'ink' } : {};
  const withValue = (svg: ReactElement): ReactElement =>
    showValue ? (
      <span className={styles.withValue} style={{ '--progress-ring-hole': hole } as CSSProperties}>
        {svg}
        <span className={styles.valueBox} aria-hidden="true">
          <span className={styles.valueFit}>
            <Text as="span" size="inherit" weight="medium" numeric tone="primary" leading="none">
              {Math.round(f * 100)}%
            </Text>
          </span>
        </span>
      </span>
    ) : (
      svg
    );
  if (half) {
    const len = Math.PI * r;
    const cy = cx;
    const d = `M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`;
    return withValue(
      <svg className={className} viewBox={`0 0 ${size} ${cy + Math.max(strokeWidth, tw) / 2}`} data-half="" {...tone} {...a11y} {...rest}>
        <path className={styles.track} d={d} fill="none" strokeWidth={tw} strokeLinecap="round" />
        <path
          className={styles.value}
          data-complete={f >= 1 ? '' : undefined}
          d={d}
          fill="none"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={len}
          strokeDashoffset={len * (1 - f)}
        />
        {children}
      </svg>,
    );
  }
  const c = 2 * Math.PI * r;
  return withValue(
    <svg className={className} viewBox={`0 0 ${size} ${size}`} {...tone} {...a11y} {...rest}>
      <circle className={styles.track} cx={cx} cy={cx} r={r} fill="none" strokeWidth={tw} />
      <circle
        className={styles.value}
        data-complete={f >= 1 ? '' : undefined}
        cx={cx}
        cy={cx}
        r={r}
        fill="none"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - f)}
      />
      {children}
    </svg>,
  );
}
