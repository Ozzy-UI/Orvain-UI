import { titleWhenCut } from '@orvain/utils';
import { forwardRef, type CSSProperties, type Ref, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { chartColorVar, type ChartPaint } from '@orvain/utils';
import { Divider } from '../Divider';
import { LegendMarker } from '../LegendMarker';
import styles from '@orvain/styles/components/ChartTooltip/ChartTooltip.module.css';

/** Where the card sits relative to the anchor dot. */
export type ChartTooltipSide = 'top' | 'right' | 'bottom' | 'left';
/** How the card lines up with the dot along that side. */
export type ChartTooltipAlign = 'start' | 'center' | 'end';

/**
 * The card's look:
 * - `default`: the Figma "ForceTip Banner" (radius 16, padding 12, an anchor dot);
 * - `compact`: the chart value card (radius 8, padding 8 / 10, 150–260px wide,
 *   rows of dot · label · value), the look of every metric chart's hover card;
 * - `dark`: a dark inverse tip (radius 10, 12.5px semibold), one line of text
 *   with an optional `<small>` note or `<KbdKey size="2xs" surface="ink">` key after it.
 */
export type ChartTooltipVariant = 'default' | 'compact' | 'dark';

/** One "Chart Legends" row in the card. */
export interface ChartTooltipItem {
  /** Series name (Figma "Revenue"). */
  label: string;
  /** Formatted value (Figma "$6.8k"). */
  value: string;
  /**
   * Legend dot colour (default `green`, as drawn). In the `compact` card a
   * row without `color` or `marker` has no dot.
   */
  color?: ChartPaint | undefined;
  /** `compact`: the row draws the `marker` render prop (your own 8px marker, a texture swatch) instead of the dot. */
  marker?: boolean | undefined;
  /** `compact`: the row the pointer is on; its label turns primary and semibold. */
  active?: boolean | undefined;
}

export interface ChartTooltipProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'title'> {
  /** The card's look (default `default`, the Figma ForceTip). */
  variant?: ChartTooltipVariant;
  /** Card heading (Figma "May 2026"); the text of a `dark` tip. */
  title?: string | undefined;
  /** Legend rows. */
  items?: ChartTooltipItem[] | undefined;
  /** Footer line under a divider (Figma "Selected"). Omit to hide both. */
  footer?: string | undefined;
  /** Card position relative to the dot (default `top`). */
  side?: ChartTooltipSide;
  /** Card alignment along that side (default `center`). */
  align?: ChartTooltipAlign;
  /** Show the anchor dot (Figma "Legend"; default true for `default`, false for `compact` and `dark`). */
  anchor?: boolean | undefined;
  /** Anchor dot colour (default `blue`). */
  anchorColor?: ChartPaint | undefined;
  /** `compact`: the marker of a row whose item sets `marker` (your own 8px swatch). */
  marker?: ((item: ChartTooltipItem, index: number) => ReactNode) | undefined;
  /** Extra content after the rows (after the title in a `dark` tip). */
  children?: ReactNode;
}

const SIDE_CLASS: Record<ChartTooltipSide, string> = {
  top: styles.sideTop!,
  right: styles.sideRight!,
  bottom: styles.sideBottom!,
  left: styles.sideLeft!,
};

const ALIGN_CLASS: Record<ChartTooltipAlign, string | undefined> = {
  start: styles.alignStart,
  center: undefined,
  end: styles.alignEnd,
};

const dotStyle = (color: ChartPaint): CSSProperties => ({ '--chart-tooltip-dot': chartColorVar(color, 'dot') }) as CSSProperties;

// The ref is the root: a <div>, or a <span> for the `dark` tip.
export const ChartTooltip = forwardRef<HTMLElement, ChartTooltipProps>(
  (
    {
      variant = 'default',
      title,
      items = [],
      footer,
      side = 'top',
      align = 'center',
      anchor,
      anchorColor = 'blue',
      className,
      role = 'tooltip',
      marker,
      children,
      ...rest
    },
    ref,
  ) => {
    const dot = (anchor ?? variant === 'default') ? (
      <LegendMarker type="dot" color={anchorColor} className={styles.dot} data-anchor="" />
    ) : null;

    // `dark`: one inline box (it can sit inside text or a button), the title then the children.
    if (variant === 'dark') {
      return (
        <span
          ref={ref}
          role={role}
          className={clsx(styles.root, styles.dark, className)}
          {...rest}
        >
          {title}
          {children}
        </span>
      );
    }

    // `compact`: the root is the card; rows are dot · label · value.
    if (variant === 'compact') {
      return (
        <div ref={ref as Ref<HTMLDivElement>} role={role} className={clsx(styles.root, styles.compact, className)} {...rest}>
          {title != null ? <p className={styles.title}>{title}</p> : null}
          {items.length > 0 ? (
            <ul className={styles.items}>
              {items.map((item, i) => {
                const mark = item.marker ? marker?.(item, i) : item.color ? <span className={styles.compactDot} style={dotStyle(item.color)} aria-hidden="true" /> : null;
                return (
                  <li
                    key={`${item.label}-${i}`}
                    className={clsx(styles.item, !(item.marker || item.color) && styles.itemPlain, item.active && styles.itemActive)}
                  >
                    {mark}
                    <span className={styles.itemLabel}>{item.label}</span>
                    <span className={styles.itemValue}>{item.value}</span>
                  </li>
                );
              })}
            </ul>
          ) : null}
          {children}
          {footer ? (
            <>
              <Divider decorative={false} />
              <p className={styles.footer}>{footer}</p>
            </>
          ) : null}
        </div>
      );
    }

    return (
      <div
        ref={ref as Ref<HTMLDivElement>}
        role={role}
        className={clsx(styles.root, SIDE_CLASS[side], ALIGN_CLASS[align], className)}
        {...rest}
      >
        <div className={styles.card}>
          {title ? <p className={styles.title} onPointerEnter={titleWhenCut}>{title}</p> : null}
          {items.length > 0 ? (
            <ul className={styles.items}>
              {items.map((item, i) => (
                <li key={`${item.label}-${i}`} className={styles.item}>
                  <span className={styles.itemBody}>
                    <LegendMarker type="dot" color={item.color ?? 'green'} className={styles.dot} />
                    <span className={styles.itemValue}>{item.value}</span>
                  </span>
                  <span className={styles.itemLabel}>{item.label}</span>
                </li>
              ))}
            </ul>
          ) : null}
          {children}
          {footer ? (
            <>
              <Divider decorative={false} />
              <p className={styles.footer} onPointerEnter={titleWhenCut}>{footer}</p>
            </>
          ) : null}
        </div>
        {dot}
      </div>
    );
  },
);

ChartTooltip.displayName = 'ChartTooltip';
