import { forwardRef, useId, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { KbdKey } from '../../../KbdKey';
import { SeriesDot } from '../../popovers/DataPopParts/SplitBar';
import { AnalyticsLink } from '../../popovers/DataPopParts/AnalyticsLink';
import { styles as dp } from '../../popovers/DataPopParts/styles';
import { Popover, type PopoverProps } from './Popover';
import { PopoverBody, PopoverFoot, PopoverHead } from './popoverParts';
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
  /** Footer text, e.g. "other days". Rendered as authored. */
  step?: ReactNode;
  /** Draw the ← → keys before `step` (the day picker's hint). */
  arrowKeys?: boolean;
  /** Accessible name of the × button. Defaults to "Close". */
  dismissLabel?: string;
  /** The footer's link to the details (the analytics link). */
  actionLabel?: ReactNode;
  onAction?: () => void;
}

/**
 * DataPopover — the Data popover blocks' card (Figma "Data Popover v1 [1.0]",
 * 5278:7234) in a 12-position Popover: a title with its × and a date line,
 * one legend row per category (series dot, name, count) and a footer with the
 * arrow-key hint and the link to the details. Built on {@link Popover}
 * (non-modal dialog).
 */
export const DataPopover = forwardRef<HTMLDivElement, DataPopoverProps>(
  (
    {
      title,
      subtitle,
      items,
      buttons = true,
      step,
      arrowKeys = false,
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
    const dismissLabel = dismissLabelProp ?? t('common.close');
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
        <PopoverHead id={titleId} title={title} sub={subtitle} dismissible closeLabel={dismissLabel} />
        <PopoverBody>
          <ul className={clsx(dp.lgl, styles.dataScope)}>
            {items.map((item, i) => (
              <li key={i}>
                <SeriesDot index={i % 3} />
                <span className={dp.n}>{item.label}</span>
                <b className={dp.tn}>{item.value}</b>
              </li>
            ))}
          </ul>
        </PopoverBody>
        {buttons ? (
          <PopoverFoot
            data-footer="information"
            className={styles.dataScope}
            meta={
              step != null || arrowKeys ? (
                <span className={dp.st}>
                  {arrowKeys ? (
                    <>
                      <KbdKey size="xs" label="←" className={dp.kbd} aria-hidden="true" />
                      <KbdKey size="xs" label="→" className={dp.kbd} aria-hidden="true" />
                    </>
                  ) : null}
                  {step}
                </span>
              ) : undefined
            }
          >
            {actionLabel != null ? (
              <AnalyticsLink
                onClick={(e) => {
                  e.preventDefault();
                  onAction?.();
                }}
              >
                {actionLabel}
              </AnalyticsLink>
            ) : null}
          </PopoverFoot>
        ) : null}
      </Popover>
    );
  },
);
DataPopover.displayName = 'DataPopover';
