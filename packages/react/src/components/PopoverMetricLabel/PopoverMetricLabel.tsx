import { forwardRef, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { chartColorVar, type ChartColor } from '@orvain/utils';
import styles from '@orvain/styles/components/PopoverMetricLabel/PopoverMetricLabel.module.css';

/** Figma "Data Type" axis. */
export type PopoverMetricLabelType = 'metric' | 'data';

export interface PopoverMetricLabelProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Figma "Data Type": `metric` (bar + H4 value) or `data` (label + detail). Defaults to `metric`. */
  dataType?: PopoverMetricLabelType;
  /** Main text — Figma `header` ("35.92%") on Metric, `label` ("GB") on Data. */
  label: ReactNode;
  /** Secondary line — Figma `context` ("397.66 over 1,107") on Metric, `details` ("Country") on Data. */
  detail?: ReactNode | undefined;
  /** Metric bar colour. Defaults to `red` (Figma #EC0D33). */
  color?: ChartColor | undefined;
  /** Draw the Figma divider (below a Metric, right of a Data cell). Defaults to true. */
  divider?: boolean;
}

/**
 * PopoverMetricLabel — Figma "Data Context Labels [1.0]" (5278:8337): the
 * metric header and the data cells of Data Popover v2. The bar is decorative.
 */
export const PopoverMetricLabel = forwardRef<HTMLDivElement, PopoverMetricLabelProps>(
  ({ dataType = 'metric', label, detail, color = 'red', divider = true, className, style, ...rest }, ref) => (
    <div
      ref={ref}
      className={clsx(styles.root, styles[dataType], divider && styles.divider, className)}
      data-type={dataType}
      style={{ '--ods-context-color': chartColorVar(color, 'fill'), ...style } as CSSProperties}
      {...rest}
    >
      {dataType === 'metric' ? <span className={styles.bar} aria-hidden="true" /> : null}
      <div className={styles.text}>
        <p className={styles.label}>{label}</p>
        {detail != null && detail !== '' ? <p className={styles.detail}>{detail}</p> : null}
      </div>
    </div>
  ),
);
PopoverMetricLabel.displayName = 'PopoverMetricLabel';
