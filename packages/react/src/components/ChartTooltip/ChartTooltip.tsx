import { chartConstants, titleWhenCut } from '@orvain/utils';
import { forwardRef, useRef, type Ref, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { type ChartPaint } from '@orvain/utils';
import { floatingClass, useFloating } from '../../internal/useFloating';
import { Badge } from '../Badge';
import { LegendMarker } from '../LegendMarker';
import styles from '@orvain/styles/components/ChartTooltip/ChartTooltip.module.css';

/** Where the floating card sits next to the element that holds it. */
export type ChartTooltipSide = 'top' | 'right' | 'bottom' | 'left';
/** How the floating card lines up with that element along its side. */
export type ChartTooltipAlign = 'start' | 'center' | 'end';
/** Tone of the header badge: the soft Badge intents a chart state uses. */
export type ChartTooltipBadgeIntent = 'brand' | 'neutral' | 'success' | 'warning' | 'error';

/** A soft Badge at the end of the header band ("Selected", "Biggest drop"). */
export interface ChartTooltipBadge {
  label: string;
  /** Default `brand`. */
  intent?: ChartTooltipBadgeIntent | undefined;
}

/** One row of the card: key · name · value. */
export interface ChartTooltipItem {
  /** Series name ("Revenue"). */
  label: string;
  /** Formatted value ("$6.8k"), or the text that says it is missing ("No data") when `missing` is set. */
  value: string;
  /** Series colour of the key. A row without `color` or `marker` has no key. */
  color?: ChartPaint | undefined;
  /** The row draws the `marker` render prop (your own 8px key, a texture swatch) instead of the dot. */
  marker?: boolean | undefined;
  /** The row the pointer is on: its value takes the brand colour. */
  active?: boolean | undefined;
  /** The point has no value: a hollow grey key and a muted value. */
  missing?: boolean | undefined;
  /** The sum of the rows above: set apart by a hairline, label and value in primary ink. */
  total?: boolean | undefined;
}

export interface ChartTooltipProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'title'> {
  /** Header band text ("May 2026"). Without a title or badge there is no band. */
  title?: string | undefined;
  /** Soft badge at the end of the header band. */
  badge?: ChartTooltipBadge | undefined;
  /** Rows. */
  items?: ChartTooltipItem[] | undefined;
  /** Floating card position next to its element (default `top`). */
  side?: ChartTooltipSide;
  /** Floating card alignment along that side (default `center`). */
  align?: ChartTooltipAlign;
  /** The key of a row whose item sets `marker` (your own 8px swatch). */
  marker?: ((item: ChartTooltipItem, index: number) => ReactNode) | undefined;
  /**
   * Float the card: it goes to the top layer and is placed next to the element
   * that holds it, flipping and shifting at the viewport edge, and fades in.
   * Mount it only while it is shown.
   */
  floating?: boolean | undefined;
  /** Free content in the body, after the rows (a sentence, a note in `<small>`). */
  children?: ReactNode;
}

/**
 * The chart hover card, ONE look in both themes: a surface-light card with the
 * lightest hairline, radius lg and the one soft shadow; a header band on
 * surface-softer (title, optional soft badge) over the rows (key · name · value).
 */
// The ref is the root <div>.
export const ChartTooltip = forwardRef<HTMLElement, ChartTooltipProps>(
  (
    { title, badge, items = [], side = 'top', align = 'center', className, role = 'tooltip', marker, floating = false, children, ...rest },
    ref,
  ) => {
    const own = useRef<HTMLElement | null>(null);
    const setRef = (el: HTMLElement | null) => {
      own.current = el;
      if (typeof ref === 'function') ref(el);
      else if (ref) ref.current = el;
    };
    // Places the card next to the element it sits in (the cell, bar or column it describes).
    useFloating({
      open: floating,
      anchor: () => own.current?.parentElement ?? null,
      floating: own,
      side,
      align,
      offset: chartConstants.CHART_SIZE.floatOffset,
      flip: true,
      shift: true,
    });

    const head = title || badge;
    const body = items.length > 0 || children != null;
    return (
      <div ref={setRef as Ref<HTMLDivElement>} role={role} className={clsx(styles.root, floating && [floatingClass, styles.float], className)} {...rest}>
        {head ? (
          <div className={styles.head}>
            {title ? <p className={styles.title} onPointerEnter={titleWhenCut}>{title}</p> : null}
            {badge ? <Badge className={styles.badge} appearance="soft" pill size="2xs" intent={badge.intent ?? 'brand'} label={badge.label} /> : null}
          </div>
        ) : null}
        {body ? (
          <div className={styles.body}>
            {items.length > 0 ? (
              <ul className={styles.items}>
                {items.map((item, i) => {
                  const key = item.missing ? (
                    <LegendMarker type="flat-ring" color="grey" />
                  ) : item.marker ? (
                    marker?.(item, i)
                  ) : item.color ? (
                    <LegendMarker type="flat-dot" color={item.color} />
                  ) : null;
                  return (
                    <li
                      key={`${item.label}-${i}`}
                      className={clsx(
                        styles.item,
                        key == null && styles.itemPlain,
                        item.active && styles.itemActive,
                        item.missing && styles.itemMissing,
                        item.total && styles.itemTotal,
                      )}
                    >
                      {key}
                      <span className={styles.itemLabel}>{item.label}</span>
                      <span className={styles.itemValue}>{item.value}</span>
                    </li>
                  );
                })}
              </ul>
            ) : null}
            {children != null ? <div className={styles.note}>{children}</div> : null}
          </div>
        ) : null}
      </div>
    );
  },
);

ChartTooltip.displayName = 'ChartTooltip';
