import { forwardRef, useId, type ReactNode } from 'react';
import { clsx } from 'clsx';
import type { ChartColor } from '@orvain/utils';
import { PopoverMetricLabel } from '../../../PopoverMetricLabel';
import { Popover, type PopoverProps } from './Popover';
import { PopoverInfoFooter } from './popoverParts';
import { enCommon, enNavigationMetricPopover } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import cp from '@orvain/styles/components/blocks/overlay/Popover/ContextPopover.module.css';
import styles from '@orvain/styles/components/blocks/overlay/Popover/PopoverContent.module.css';

export interface MetricPopoverMetric {
  /** Big value — Figma "35.92%". */
  label: ReactNode;
  /** Context line — Figma "397.66 over 1,107". */
  detail?: ReactNode;
  /** Bar colour. Defaults to `red` (Figma). */
  color?: ChartColor;
}

export interface MetricPopoverCell {
  /** Figma "GB" / "Q1/2026". */
  label: ReactNode;
  /** Figma "Country" / "Quarters". */
  detail?: ReactNode;
}

export interface MetricPopoverProps extends Omit<PopoverProps, 'children' | 'title' | 'appearance' | 'look' | 'tailOffset' | 'width' | 'glide' | 'inline'> {
  /** Optional title above the metric (Figma draws none, so it is off by
   *  default). When set it also names the dialog. */
  title?: ReactNode;
  /** Metric header (Data Context Labels, Data Type=Metric). */
  metric: MetricPopoverMetric;
  /** Data cells side by side under the metric (Data Type=Data; Figma draws two). */
  cells?: MetricPopoverCell[];
  /** Show the footer — Figma `buttons`. Defaults to true. */
  buttons?: boolean;
  /** Footer text, e.g. "Step 1 of 4". Rendered as authored. */
  step?: ReactNode;
  /** Secondary footer button; it closes the popover. Defaults to "Close". */
  dismissLabel?: ReactNode;
  /** Primary footer button. */
  actionLabel?: ReactNode;
  onAction?: () => void;
}

/**
 * MetricPopover — Figma "Data Popover v2 [1.0]" (5278:7847): a 320px popover
 * with a metric (coloured bar, H4 value, context line) over a row of data
 * cells, and an Information footer. Built on {@link Popover} (12 tail
 * positions, non-modal dialog). Name it with `aria-label` (default
 * "Data details"), or give it a `title` (not in Figma, off by default),
 * which then names it.
 */
export const MetricPopover = forwardRef<HTMLDivElement, MetricPopoverProps>(
  (
    {
      title,
      metric,
      cells = [],
      buttons = true,
      step,
      dismissLabel: dismissLabelProp,
      actionLabel,
      onAction,
      // Popover's defaults, spelled out so the wrapper documents them.
      placement = 'bottom',
      align = 'start',
      offset = 8,
      arrow = true,
      collision = true,
      focusOnOpen = true,
      className,
      ...popoverProps
    },
    ref,
  ) => {
    const t = useMessages(enCommon, enNavigationMetricPopover);
    const dismissLabel = dismissLabelProp === undefined ? t('common.close') : dismissLabelProp;
    const uid = useId().replace(/:/g, '');
    const titleId = `ods-dp2-title-${uid}`;
    const hasTitle = title != null && title !== '';
    const named = popoverProps['aria-label'] || popoverProps['aria-labelledby'];
    return (
    <Popover
      ref={ref}
      placement={placement}
      align={align}
      offset={offset}
      arrow={arrow}
      collision={collision}
      focusOnOpen={focusOnOpen}
      aria-label={named || hasTitle ? undefined : t('navigation.metricPopover.label')}
      aria-labelledby={!named && hasTitle ? titleId : undefined}
      {...popoverProps}
      className={clsx(cp.panel, className)}
    >
      <div className={clsx(styles.dataV2, buttons && styles.divided)}>
        {hasTitle ? (
          <p id={titleId} className={clsx(styles.titleH6, styles.dataV2Title)}>
            {title}
          </p>
        ) : null}
        <PopoverMetricLabel dataType="metric" label={metric.label} detail={metric.detail} color={metric.color} />
        {cells.length > 0 ? (
          <div className={styles.dataCells}>
            {cells.map((cell, i) => (
              <PopoverMetricLabel
                key={i}
                dataType="data"
                label={cell.label}
                detail={cell.detail}
                divider={i < cells.length - 1}
              />
            ))}
          </div>
        ) : null}
      </div>
      {buttons ? (
        <PopoverInfoFooter step={step} dismissLabel={dismissLabel} actionLabel={actionLabel} onAction={onAction} />
      ) : null}
    </Popover>
    );
  },
);
MetricPopover.displayName = 'MetricPopover';
