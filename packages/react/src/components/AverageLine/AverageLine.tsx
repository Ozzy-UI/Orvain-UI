import { forwardRef, type CSSProperties, type HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { chartColorVar, type ChartPaint } from '@orvain/utils';
import { Badge } from '../Badge';
import { tagIntent, tagVars } from './tagTone';
import { AverageLineRule } from './AverageLineRule';
import styles from '@orvain/styles/components/AverageLine/AverageLine.module.css';

/** Figma "Colors". */
export type AverageLineColor = 'grey' | 'brand';

/** Figma "State": v1 Solid / v2 Dotted line, plus `dashed` (4px dashes, 4px gaps) for targets and forecasts. */
export type AverageLineLineStyle = 'solid' | 'dotted' | 'dashed';

/** Line colour: `default` = the tag colour, `subtle` = the hairline colour (Border/Subtle). */
export type AverageLineLineTone = 'default' | 'subtle';

/** `horizontal`: tag at the start, line to the right (Figma). `vertical`: tag on top, line down (horizontal bar charts' average). */
export type AverageLineOrientation = 'horizontal' | 'vertical';

export type AverageLineTagPlacement = 'start' | 'end';

export interface AverageLineProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Tag text (Figma default "Avg 6.8%"). */
  label: string;
  /**
   * Figma "Colors" (default `grey`, the #070707 reference grey), or any chart
   * colour / `var(--…)` paint for the tag and line.
   */
  color?: AverageLineColor | ChartPaint;
  /** Figma "State" (default `solid`). */
  lineStyle?: AverageLineLineStyle;
  /** Figma "Line": draw the reference line (default `true`). */
  line?: boolean;
  /** Draw the value tag (default `true`); `false` leaves the bare line. */
  tag?: boolean;
  /** Line colour (default `default`, the tag colour). */
  lineTone?: AverageLineLineTone;
  /** Line direction (default `horizontal`, as drawn). `vertical` puts the tag above a vertical line. */
  orientation?: AverageLineOrientation;
  /** Horizontal only: `end` = the tag above the line at its end (website
   *  Metric card). Default `start`, before the line. */
  tagPlacement?: AverageLineTagPlacement;
}


/** The two Figma colours are classes; any other paint is set inline. */
const paintVars = (color: AverageLineColor | ChartPaint): CSSProperties | undefined =>
  color === 'grey' || color === 'brand'
    ? undefined
    : ({ '--item-color': chartColorVar(color) } as CSSProperties);


export const AverageLine = forwardRef<HTMLDivElement, AverageLineProps>(
  ({ label, color = 'grey', lineStyle = 'solid', line = true, tag = true, lineTone = 'default', orientation = 'horizontal', tagPlacement = 'start', className, style, ...rest }, ref) => {
    const vertical = orientation === 'vertical';
    return (
      <div
        ref={ref}
        className={clsx(
          styles.root,
          color === 'brand' ? styles.colorBrand : color === 'grey' ? styles.colorGrey : styles.colorPaint,
          lineTone === 'subtle' && styles.lineSubtle,
          vertical && styles.vertical,
          orientation === 'horizontal' && tagPlacement === 'end' && styles.tagEnd,
          className,
        )}
        style={paintVars(color) ? { ...paintVars(color), ...style } : style}
        {...rest}
      >
        {tag ? (
          <span className={styles.tag}>
            <Badge
              appearance="soft"
              pill
              size="2xs"
              intent={tagIntent(color)}
              label={label}
              style={tagVars(color)}
            />
          </span>
        ) : null}
        {line ? <AverageLineRule className={clsx(styles.line, lineStyle === 'solid' && styles.lineSolid)} lineStyle={lineStyle} vertical={vertical} /> : null}
      </div>
    );
  },
);

AverageLine.displayName = 'AverageLine';
