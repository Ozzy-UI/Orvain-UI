import type { HTMLAttributes, ReactNode } from 'react';
import { Sparkline } from '../Sparkline';
import styles from '@orvain/styles/components/MapCallout/MapCalloutParts.module.css';

export interface MapCalloutSparkProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** The values, oldest first. */
  data: number[];
  /** The axis' first label ("12 weeks ago", "10:00"). */
  start?: string | undefined;
  /** The axis' last label ("This week", "now"). */
  end?: string | undefined;
  /** Between the two (a trend word with its glyph). */
  middle?: ReactNode;
  /** Sparkline's bottom and top values. */
  min?: number | undefined;
  max?: number | undefined;
  /** Line height in px. Default 36. */
  height?: number;
}

/** A Sparkline with its dotted average and a one-line axis under it. */
export function MapCalloutSpark({ data, start, end, middle, min, max, height = 36, className, ...rest }: MapCalloutSparkProps) {
  return (
    <div className={className} {...rest}>
      <Sparkline data={data} average {...(min != null ? { min } : {})} {...(max != null ? { max } : {})} height={height} color="var(--map-ink)" className={styles.spark} />
      <div className={styles.axis}>
        <span>{start}</span>
        {middle != null && <span className={styles.middle}>{middle}</span>}
        <span>{end}</span>
      </div>
    </div>
  );
}
