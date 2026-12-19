import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import type { ChartColor } from '@orvain/utils';
import { LegendMarker } from '../LegendMarker';
import styles from '@orvain/styles/components/PopoverMetricLabel/PopoverMetricLabel.module.css';

/** Figma "Data Type" axis. */
export type PopoverMetricLabelType = 'metric' | 'data';

export interface PopoverMetricLabelProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Figma "Data Type": `metric` (H4 value + context) or `data` (label + detail). Defaults to `metric`. */
  dataType?: PopoverMetricLabelType;
  /** Main text — Figma `header` ("35.92%") on Metric, `label` ("GB") on Data. */
  label: ReactNode;
  /** Secondary line — Figma `context` ("397.66 over 1,107") on Metric, `details` ("Country") on Data. */
  detail?: ReactNode | undefined;
  /** Series colour of the legend dot before a metric's value. No dot when left out. */
  color?: ChartColor | undefined;
  /** Draw the Figma divider (below a Metric, right of a Data cell). Defaults to true. */
  divider?: boolean;
}

/**
 * PopoverMetricLabel — Figma "Data Context Labels [1.0]" (5278:8337): the
 * metric header and the data cells of Data Popover v2. The legend dot is decorative.
 */
export const PopoverMetricLabel = forwardRef<HTMLDivElement, PopoverMetricLabelProps>(
  ({ dataType = 'metric', label, detail, color, divider = true, className, ...rest }, ref) => (
    <div
      ref={ref}
      className={clsx(styles.root, styles[dataType], divider && styles.divider, className)}
      data-type={dataType}
      {...rest}
    >
      {dataType === 'metric' && color ? <LegendMarker type="flat-dot" color={color} className={styles.mark} /> : null}
      <div className={styles.text}>
        <p className={styles.label}>{label}</p>
        {detail != null && detail !== '' ? <p className={styles.detail}>{detail}</p> : null}
      </div>
    </div>
  ),
);
PopoverMetricLabel.displayName = 'PopoverMetricLabel';
