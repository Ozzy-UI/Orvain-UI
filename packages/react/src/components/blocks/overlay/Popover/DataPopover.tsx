import { forwardRef, useId, type ReactNode } from 'react';
import { clsx } from 'clsx';
import type { IconSource } from '@orvain/icons';
import type { ChartColor } from '@orvain/utils';
import { PopoverDataRow } from '../../../PopoverDataRow';
import { Popover, type PopoverProps } from './Popover';
import { PopoverInfoFooter } from './popoverParts';
import { enCommon } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import cp from '@orvain/styles/components/blocks/overlay/Popover/ContextPopover.module.css';
import styles from '@orvain/styles/components/blocks/overlay/Popover/PopoverContent.module.css';

/** One Data Impression Basic [1.0] row. */
export interface DataPopoverItem {
  /** Category, e.g. "Desktop". */
  label: ReactNode;
  /** Count, e.g. 49. */
  value: ReactNode;
  /** Series dot colour. Defaults to the chart palette order (green, blue, red in Figma). */
  color?: ChartColor;
  /** Key-icon tile instead of the dot (Data Impression Icon=Yes). */
  icon?: IconSource;
}

export interface DataPopoverProps extends Omit<PopoverProps, 'children' | 'title' | 'appearance' | 'look' | 'tailOffset' | 'width' | 'glide' | 'inline'> {
  /** Title — Figma "Impressions" (H6). Names the dialog. */
  title: ReactNode;
  /** Line under the title — Figma "Tuesday 17 February 2026". */
  subtitle?: ReactNode;
  /** Category rows. */
  items: DataPopoverItem[];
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

/** Figma's three rows: green, blue, red. */
const FIGMA_ORDER: ChartColor[] = ['green', 'blue', 'red', 'purple', 'orange', 'yellow', 'grey'];

/**
 * DataPopover — Figma "Data Popover v1 [1.0]" (5278:7234): a 320px popover
 * with a title, a date line and Data Impression rows (dot, category, count),
 * over an Information footer ("Step 1 of 4", Close, Analytics). Built on
 * {@link Popover} (12 tail positions, non-modal dialog).
 */
export const DataPopover = forwardRef<HTMLDivElement, DataPopoverProps>(
  (
    {
      title,
      subtitle,
      items,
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
    const t = useMessages(enCommon);
    const dismissLabel = dismissLabelProp === undefined ? t('common.close') : dismissLabelProp;
    const uid = useId().replace(/:/g, '');
    const titleId = `ods-dp-title-${uid}`;
    const labelled = popoverProps['aria-label'] || popoverProps['aria-labelledby'];
    return (
      <Popover
        ref={ref}
        placement={placement}
        align={align}
        offset={offset}
        arrow={arrow}
        collision={collision}
        focusOnOpen={focusOnOpen}
        aria-labelledby={labelled ? undefined : titleId}
        {...popoverProps}
        className={clsx(cp.panel, className)}
      >
        <div className={clsx(styles.body, buttons && styles.divided)}>
          <div className={styles.dataStack}>
            <div className={styles.dataHeading}>
              <p id={titleId} className={styles.titleH6}>{title}</p>
              {subtitle != null && subtitle !== '' ? <p className={styles.description}>{subtitle}</p> : null}
            </div>
            <ul className={styles.dataStack}>
              {items.map((item, i) => (
                <li key={i}>
                  <PopoverDataRow
                    label={item.label}
                    value={item.value}
                    color={item.color ?? FIGMA_ORDER[i % FIGMA_ORDER.length]}
                    icon={item.icon}
                  />
                </li>
              ))}
            </ul>
          </div>
        </div>
        {buttons ? (
          <PopoverInfoFooter step={step} dismissLabel={dismissLabel} actionLabel={actionLabel} onAction={onAction} />
        ) : null}
      </Popover>
    );
  },
);
DataPopover.displayName = 'DataPopover';
