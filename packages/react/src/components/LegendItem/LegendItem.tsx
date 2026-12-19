import { forwardRef, type HTMLAttributes, type ReactNode, type Ref } from 'react';
import { clsx } from 'clsx';
import type { ChartPaint } from '@orvain/utils';
import { FlatButton } from '../FlatButton';
import { LegendMarker, type LegendMarkerSize, type LegendMarkerTheme, type LegendMarkerType } from '../LegendMarker';
import styles from '@orvain/styles/components/LegendItem/LegendItem.module.css';

/**
 * Figma "Size": Large (16px text), Medium (14px), Small (12px), plus `xs`, the
 * flat look of the block legends: 12.5px, a weight-500 muted label, a weight-600
 * value in tabular figures, 6px between marker, label and value. `xs` takes its
 * font family, line height and letter spacing from the surrounding text.
 */
export type LegendItemSize = 'lg' | 'md' | 'sm' | 'xs';

/**
 * Which text is bold when a `value` is shown.
 * - `label`: Figma Type v2 (bold label, muted value). Without a value this is Type v1.
 * - `value`: Figma Type v3 (secondary label, bold value).
 */
export type LegendItemEmphasis = 'label' | 'value';

/**
 * How the item is laid out:
 * - `inline`: marker, label and value hug their content (default).
 * - `row`: a full-width table row: marker and label, then the value and an
 *   optional `share`, each right-aligned in its own column. Made for size `xs`.
 */
export type LegendItemLayout = 'inline' | 'row';

export interface LegendItemProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  /** Series name; any content, e.g. a label with drawn dashes. */
  label: ReactNode;
  /** Optional figure after the label (Figma "Stats", e.g. "0%"); any content, e.g. rolling digits. */
  value?: ReactNode;
  /** Bold text when `value` is set (default `label`). */
  emphasis?: LegendItemEmphasis;
  /** Puts the `value` before the label, right after the marker ("3 Syncing"). Default `false`. */
  valueFirst?: boolean;
  /** Figma "Size" (default `md`). */
  size?: LegendItemSize;
  /** `row` layout: a muted figure in a last column ("59%"). Pass an empty string to keep the column in a list where only some rows have one. */
  share?: string | undefined;
  /** `inline` (default) or `row`, a full-width row with value and share columns. */
  layout?: LegendItemLayout;
  /** Figma "Legend Type": `dot` v1, `swatch` v2, `bar` Border (default `dot`), one of the flat keys (`flat-dot`, `flat-square`, `flat-tick` and the rest, see LegendMarker), or `none` for a key without a marker. */
  marker?: LegendMarkerType | 'none';
  /** Your own drawing in place of the marker (e.g. a small chart glyph). */
  art?: ReactNode;
  /** Series colour of the marker, or a `var(--…)` paint (default `grey`). */
  color?: ChartPaint;
  /** `swatch` marker only: Figma Theme (default `solid`). */
  theme?: LegendMarkerTheme;
  /** `swatch` marker only: round swatch (default `false`). */
  rounded?: boolean;
  /**
   * Makes the item a toggle: a DS FlatButton (tertiary, pill) with `aria-pressed`
   * (shown series `true` = the pressed look, hidden `false`, drawn at the chart "off" opacity).
   * Leave unset for a plain key.
   */
  pressed?: boolean | undefined;
  /** Called with the next state when a toggle item is pressed. */
  onPressedChange?: ((pressed: boolean) => void) | undefined;
}

const SIZE_CLASS: Record<LegendItemSize, string> = {
  lg: styles.sizeLg!,
  md: styles.sizeMd!,
  sm: styles.sizeSm!,
  xs: styles.sizeXs!,
};

/** Every `flat-*` key (and no marker) spaces like the flat keys. */
const markerClass = (marker: LegendMarkerType | 'none'): string =>
  marker === 'dot' ? styles.markerTypeDot! : marker === 'swatch' ? styles.markerTypeSwatch! : marker === 'bar' ? styles.markerTypeBar! : styles.markerTypeFlat!;

/** FlatButton size of a toggle item, by the key's text size. */
const BUTTON_SIZE = { lg: 'sm', md: 'sm', sm: 'xs', xs: 'xs' } as const;

/** Figma: the v1 dot is the 20px frame at every size; the v2 swatch is 20 / 16 / 12. */
const SWATCH_SIZE: Record<LegendItemSize, LegendMarkerSize> = { lg: 'md', md: 'sm', sm: 'xs', xs: 'xs' };

/**
 * One series key: marker, label and an optional value.
 *
 * Size `xs` reads these custom properties, which a block may set on the item or
 * any ancestor to match its own type:
 * - `--legend-text-size` (12.5px), `--legend-item-gap` (6px, marker to label to value);
 * - `--legend-label-color` (content muted), `--legend-label-weight` (500);
 * - `--legend-value-color` (content primary), `--legend-value-weight` (600).
 * The flat markers read `--legend-marker-size` and `--legend-marker-radius` (see LegendMarker).
 */

export const LegendItem = forwardRef<HTMLElement, LegendItemProps>(
  (
    {
      label,
      value,
      emphasis = 'label',
      valueFirst = false,
      size = 'md',
      share,
      layout = 'inline',
      marker = 'dot',
      art,
      color = 'grey',
      theme = 'solid',
      rounded = false,
      pressed,
      onPressedChange,
      className,
      ...rest
    },
    ref,
  ) => {
    const toggle = pressed !== undefined;
    const rootClass = clsx(
      styles.root,
      SIZE_CLASS[size],
      markerClass(marker),
      emphasis === 'value' && styles.emphasisValue,
      layout === 'row' && styles.layoutRow,
      layout === 'row' && share !== undefined && styles.hasShare,
      toggle && styles.toggle,
      className,
    );
    const valueNode = value != null && value !== '' ? <span className={styles.value}>{value}</span> : null;
    const content = (
      <>
        <span className={styles.body}>
          {art != null ? (
            <span className={styles.art} aria-hidden="true">
              {art}
            </span>
          ) : marker !== 'none' ? (
            <LegendMarker
              type={marker}
              color={color}
              size={marker === 'swatch' ? SWATCH_SIZE[size] : 'md'}
              theme={theme}
              rounded={rounded}
              className={clsx(styles.marker, marker === 'bar' && styles.markerBar)}
            />
          ) : null}
          {valueFirst && layout !== 'row' ? valueNode : null}
          {label != null && label !== '' ? <span className={styles.label}>{label}</span> : null}
        </span>
        {layout === 'row' ? <span className={styles.value}>{value}</span> : valueFirst ? null : valueNode}
        {layout === 'row' && share !== undefined ? <span className={styles.share}>{share}</span> : null}
      </>
    );
    if (toggle) {
      const { onClick, ...buttonRest } = rest as HTMLAttributes<HTMLButtonElement>;
      return (
        <FlatButton
          ref={ref as Ref<HTMLButtonElement>}
          variant="tertiary"
          intent="neutral"
          pill
          customContent
          leftIcon={false}
          rightIcon={false}
          size={BUTTON_SIZE[size]}
          pressed={pressed}
          className={rootClass}
          {...buttonRest}
          onClick={(e) => {
            onClick?.(e);
            if (!e.defaultPrevented) onPressedChange?.(!pressed);
          }}
        >
          {content}
        </FlatButton>
      );
    }
    return (
      <span ref={ref as Ref<HTMLSpanElement>} className={rootClass} {...rest}>
        {content}
      </span>
    );
  },
);

LegendItem.displayName = 'LegendItem';
