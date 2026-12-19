import { forwardRef, type CSSProperties, type HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { chartFillVars, type ChartPaint, type ChartTexture } from '@orvain/utils';
import texture from '@orvain/styles/internal/ChartTexture.module.css';
import styles from '@orvain/styles/components/ChartReference/ChartReference.module.css';

export interface ChartReferenceBandProps extends Omit<HTMLAttributes<HTMLDivElement>, 'color'> {
  /** Start and end, 0–1 along the plot. */
  from: number;
  to: number;
  /** Spans plot columns (left to right) instead of rows (bottom to top). */
  columns: boolean;
  texture: ChartTexture;
  color: ChartPaint;
}

const TEXTURE_CLASS: Record<ChartTexture, string | undefined> = {
  solid: undefined,
  hatch: texture.hatch,
  stripes: texture.stripes,
  dots: texture.dots,
  gradient: texture.gradient,
};

/**
 * The band of a ChartReference: the paint's soft tint plus a shared texture. The tag
 * comes in as `children` (ChartReference draws it): the band shares the texture
 * stylesheet with the bars, and must not pull Badge's CSS in front of it.
 */
export const ChartReferenceBand = forwardRef<HTMLDivElement, ChartReferenceBandProps>(
  ({ from, to, columns, texture: kind, color, className, style, children, ...rest }, ref) => (
    <div
      ref={ref}
      className={clsx(
        styles.root,
        styles.band,
        columns ? styles.bandCategory : styles.bandValue,
        TEXTURE_CLASS[kind],
        className,
      )}
      style={
        { ...chartFillVars(color), '--ref-from': String(from), '--ref-to': String(to), ...style } as CSSProperties
      }
      {...rest}
    >
      {children}
    </div>
  ),
);

ChartReferenceBand.displayName = 'ChartReferenceBand';
