import { forwardRef, useId, type HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import type { IconSource } from '@orvain/icons';
import { RISING_STAR_BODY, RISING_STAR_EYES, RISING_STAR_SMILE, type ChartPaint } from '@orvain/utils';
import styles from '@orvain/styles/components/AiMark/AiMark.module.css';

/** Diameter: `2xs` 16px (in a chip or a line of text), `xs` 20px (a dense
 *  row), `xsm` 24px (a row or a small header), `sm` 28px (next to a message),
 *  `md` 32px, `40` and `48` (a block's own face in a header or on a call stage),
 *  `lg` 56px (an empty state). */
export type AiMarkSize = '2xs' | 'xs' | 'xsm' | 'sm' | 'md' | '40' | '48' | 'lg';
/** The Rising star, a glass star with eyes that acts out `state`. */
export type AiMarkAppearance =
  | 'star'
  /** @deprecated renders the star. */
  | 'tile'
  /** @deprecated renders the star. */
  | 'orb';
/** What the Rising star is doing. `idle` rests and
 *  blinks; `listening` rises and looks down at the composer; `thinking` looks
 *  from side to side and leans with its gaze; `responding` follows the line
 *  being written; `waiting` (needs you) looks straight out and shows the warm
 *  dot; `done` closes its eyes into the logo's chevrons once. */
export type AiMarkState = 'idle' | 'listening' | 'thinking' | 'responding' | 'waiting' | 'done';

const SIZE_CLASS: Record<AiMarkSize, string | undefined> = {
  '2xs': styles.size2xs,
  xs: styles.sizeXs,
  xsm: styles.sizeXsm,
  sm: styles.sizeSm,
  md: styles.sizeMd,
  '40': styles.size40,
  '48': styles.size48,
  lg: styles.sizeLg,
};
/** Below 28px the halo and the rim are dropped (they turn to mud). */
const SMALL: ReadonlySet<AiMarkSize> = new Set<AiMarkSize>(['2xs', 'xs', 'xsm']);

/** `tile` (default): the sky squircle with the star rising from its bottom edge.
 *  `round`: the same sky in a circle, the whole star inside it with even room
 *  around: the shape every person's face has, for an AI face next to people. */
export type AiMarkShape = 'tile' | 'round';

/** The Rising star's colour: `sky` (default), `mint`, `violet` or `amber`,
 *  e.g. one per model in AiModelPicker. */
export type AiMarkTint = 'sky' | 'mint' | 'violet' | 'amber';
const TINT: Record<AiMarkTint, string | undefined> = { sky: undefined, mint: styles.tintMint, violet: styles.tintViolet, amber: styles.tintAmber };

export interface AiMarkProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** Default `md`. */
  size?: AiMarkSize;
  /** Default `star`. Legacy `tile` and `orb` values render the star. */
  appearance?: AiMarkAppearance;
  /** @deprecated No effect: the star has no glyph. */
  icon?: IconSource;
  /** Accessible name when the mark stands alone (`role="img"`). Without it the
   *  mark is decorative and hidden from assistive tech. */
  label?: string;
  /** @deprecated No effect: use `tint` for colour. */
  color?: ChartPaint;
  /** What the star is doing. Default `idle`. */
  state?: AiMarkState;
  /** The star in a model's colour. Default `sky`. */
  tint?: AiMarkTint;
  /** Default `tile`. `round` draws the whole star inside a circle. */
  shape?: AiMarkShape;
}

/** The round frame fits the whole star (it rises out of the tile's bottom edge in
 *  the tile) inside the circle: scaled to 74% and centred, so its feet, tips and
 *  sides keep the same room at every size. */
const ROUND_FIT = 'translate(50 51) scale(0.74) translate(-50 -72)';

/** The Rising star's SVG: the sky tile, the glass body and the two eyes.
 *  `uid` keeps the gradient ids unique per instance. */
function RisingStar({ uid, small, round }: { uid: string; small: boolean; round: boolean }) {
  const id = (k: string) => `${uid}${k}`;
  return (
    <svg className={styles.starSvg} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={id('t')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className={styles.stopTileTop} />
          <stop offset="1" className={styles.stopTileBottom} />
        </linearGradient>
        <radialGradient id={id('r')} gradientUnits="userSpaceOnUse" cx="50" cy="70" r="46">
          <stop offset="0" className={styles.stopCore} />
          <stop offset="0.5" className={styles.stopMid} />
          <stop offset="0.84" className={styles.stopRim} />
          <stop offset="1" className={styles.stopEdge} />
        </radialGradient>
        <linearGradient id={id('e')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className={styles.stopEdge} />
          <stop offset="1" className={styles.stopEye} />
        </linearGradient>
        {!small && (
          <>
            <radialGradient id={id('l')} cx="0.2" cy="0" r="0.7">
              <stop offset="0" className={styles.stopLight} />
              <stop offset="1" className={styles.stopClear} />
            </radialGradient>
            <linearGradient id={id('h')} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" className={styles.stopHalo} />
              <stop offset="0.45" className={styles.stopHaloMid} />
              <stop offset="1" className={styles.stopClear} />
            </linearGradient>
            <filter id={id('b')} x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="3.6" />
            </filter>
          </>
        )}
      </defs>
      <rect width="100" height="100" fill={`url(#${id('t')})`} />
      {!small && <rect width="100" height="100" fill={`url(#${id('l')})`} />}
      <g {...(round ? { transform: ROUND_FIT } : {})}>
        <g className={styles.rise}>
          {!small && <path className={styles.halo} d={RISING_STAR_BODY} filter={`url(#${id('b')})`} />}
          <path d={RISING_STAR_BODY} fill={`url(#${id('r')})`} />
          <g className={styles.look}>
            {RISING_STAR_EYES.map((p) => (
              <g key={p.x} transform={`translate(${p.x} ${p.y}) rotate(-4)`}>
                <g className={styles.eye}>
                  <ellipse className={styles.lid} rx="6" ry="8" fill={`url(#${id('e')})`} />
                  <path className={styles.smile} d={RISING_STAR_SMILE} />
                </g>
              </g>
            ))}
          </g>
        </g>
      </g>
      {!small && !round && (
        <rect x="0.5" y="0.5" width="99" height="99" rx="22.5" fill="none" stroke={`url(#${id('h')})`} strokeWidth="1.6" />
      )}
      {!small && round && <circle cx="50" cy="50" r="49.2" fill="none" stroke={`url(#${id('h')})`} strokeWidth="1.6" />}
    </svg>
  );
}

/**
 * AiMark — the Rising star, the assistant's mark with an expressive `state`.
 * Sits next to an assistant answer, in a panel header, in an empty state,
 * on an insight or for each agent in the agent blocks.
 */
export const AiMark = forwardRef<HTMLSpanElement, AiMarkProps>(
  ({ size = 'md', appearance: _appearance = 'star', icon: _icon, label, color: _color, state = 'idle', tint = 'sky', shape = 'tile', className, style, ...rest }, ref) => {
    const uid = `aim${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
    return (
      <span
        ref={ref}
        className={clsx(styles.root, SIZE_CLASS[size], styles.star, TINT[tint], className)}
        style={style}
        data-size={size}
        data-appearance="star"
        data-state={state}
        data-shape={shape}
        {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
        {...rest}
      >
        <RisingStar uid={uid} small={SMALL.has(size)} round={shape === 'round'} />
        <span className={styles.dot} aria-hidden="true" />
      </span>
    );
  },
);
AiMark.displayName = 'AiMark';
