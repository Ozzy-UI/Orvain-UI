import { forwardRef, useId, type HTMLAttributes, type ReactNode, type Ref } from 'react';
import { clsx } from 'clsx';
import type { ChartPaint } from '@orvain/utils';
import { LegendItem, type LegendItemEmphasis, type LegendItemSize } from '../LegendItem';
import type { LegendMarkerTheme, LegendMarkerType } from '../LegendMarker';
import styles from '@orvain/styles/components/LegendGroup/LegendGroup.module.css';

/** One legend entry of the group. */
export interface LegendGroupItem {
  /** Identifies the entry for `hidden` and `onToggle` (default: the label). */
  key?: string | undefined;
  label: string;
  /** The figure after the label; any content, e.g. rolling digits. */
  value?: ReactNode;
  /** Series colour or a `var(--…)` paint (default `green`). */
  color?: ChartPaint;
  /** Swatch theme (Figma draws Ghost 8%, Ghost 20% and Solid side by side). */
  theme?: LegendMarkerTheme;
  rounded?: boolean;
  /** This entry's marker, in place of the group's `marker` (`none` for a key without one). */
  marker?: LegendMarkerType | 'none' | undefined;
  /** Your own drawing in place of this entry's marker (e.g. a small chart glyph). */
  art?: ReactNode;
  /** `false` keeps this entry a plain key even when the group has `onToggle` (default `true`). */
  toggle?: boolean | undefined;
  /** Class on the entry's LegendItem, e.g. to set its colour or the `--legend-*` hooks. */
  className?: string | undefined;
}

export interface LegendGroupProps extends Omit<HTMLAttributes<HTMLElement>, 'title' | 'children' | 'hidden'> {
  /**
   * Group title (Figma "Comparison"). Also names the group for assistive tech.
   * Leave it out for a bare row of legends: the root is then the list itself,
   * named by `aria-label` when it needs a name.
   */
  title?: string | undefined;
  /** The legends; Figma "Legend Count" is their number (Figma shows 2–3). */
  items: LegendGroupItem[];
  /** Legend size (default `lg`, as drawn). */
  size?: LegendItemSize;
  /** Legend marker (default `swatch`, Figma Legend Type v2). */
  marker?: LegendMarkerType;
  /** Bold text when items have a value (default `label`). */
  emphasis?: LegendItemEmphasis;
  /** Puts each value before its label, right after the marker ("3 Syncing"). Default `false`. */
  valueFirst?: boolean;
  /** Keys of the hidden series; with `onToggle` the legends become toggle buttons (`aria-pressed`). */
  hidden?: ReadonlySet<string> | undefined;
  /** Called with an entry's key when its toggle is pressed. */
  onToggle?: ((key: string) => void) | undefined;
}

/**
 * A row of legends, with or without a title. The row wraps; its gaps come from
 * the `--legend-group-gap` custom property (default 12px), which a block may set
 * as `<row> <column>` to match its own spacing.
 */
export const LegendGroup = forwardRef<HTMLElement, LegendGroupProps>(
  ({ title, items, size = 'lg', marker = 'swatch', emphasis = 'label', valueFirst = false, hidden, onToggle, className, ...rest }, ref) => {
    const titleId = `orvain-grouped-legend-${useId()}`;
    const list = (listClass: string | undefined, listProps?: HTMLAttributes<HTMLElement>, listRef?: Ref<HTMLUListElement>) => (
      <ul ref={listRef} className={listClass} {...listProps}>
        {items.map((item, i) => {
          const key = item.key ?? item.label;
          return (
            <li key={`${key}-${i}`} className={styles.item}>
              <LegendItem
                label={item.label}
                value={item.value}
                color={item.color ?? 'green'}
                theme={item.theme ?? 'solid'}
                rounded={item.rounded ?? false}
                size={size}
                marker={item.marker ?? marker}
                art={item.art}
                emphasis={emphasis}
                valueFirst={valueFirst}
                className={item.className}
                {...(onToggle && item.toggle !== false ? { pressed: !hidden?.has(key), onPressedChange: () => onToggle(key) } : {})}
              />
            </li>
          );
        })}
      </ul>
    );
    if (title == null || title === '') return list(clsx(styles.list, className), rest, ref as Ref<HTMLUListElement>);
    return (
      <div
        ref={ref as Ref<HTMLDivElement>}
        role="group"
        aria-labelledby={titleId}
        className={clsx(styles.root, className)}
        {...rest}
      >
        <p id={titleId} className={styles.title}>
          {title}
        </p>
        {list(styles.list)}
      </div>
    );
  },
);

LegendGroup.displayName = 'LegendGroup';
