import { forwardRef, type CSSProperties, type InputHTMLAttributes } from 'react';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/ColorSwatch/ColorSwatch.module.css';

export type ColorDotColor =
  | 'gray'
  | 'blue'
  | 'orange'
  | 'red'
  | 'green'
  | 'yellow'
  | 'purple'
  | 'sky'
  | 'pink'
  | 'teal'
  /* Website-match swatch ramp (orvain.dev colour pickers): blue primitives 50…950 + black. */
  | 'blue50'
  | 'blue100'
  | 'blue300'
  | 'blue600'
  | 'blue800'
  | 'navy'
  | 'black';

/** Swatch size: `md` = Figma Color Dots 24px, `lg` = 32px (orvain.dev colour pickers). */
export type ColorDotSize = 'md' | 'lg';

export interface ColorSwatchProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size' | 'color'> {
  /** Figma "Color" — swatch palette (default `gray`). */
  color?: ColorDotColor;
  /** Swatch size: `md` 24px (Figma, default) or `lg` 32px (orvain.dev colour pickers). */
  size?: ColorDotSize;
  /** Any CSS colour drawn in place of the palette fill (e.g. a colour being edited).
   *  `color` still names the swatch for assistive tech. */
  fill?: string;
  /** Fires with the next checked value when the user toggles the control
   *  (Vue `update:checked`). */
  onCheckedChange?: (checked: boolean) => void;
}

/** Figma "Color" → root modifier class. */
const COLOR_CLASS: Record<ColorDotColor, string> = {
  gray: styles.colorGray!,
  blue: styles.colorBlue!,
  orange: styles.colorOrange!,
  red: styles.colorRed!,
  green: styles.colorGreen!,
  yellow: styles.colorYellow!,
  purple: styles.colorPurple!,
  sky: styles.colorSky!,
  pink: styles.colorPink!,
  teal: styles.colorTeal!,
  blue50: styles.colorBlue50!,
  blue100: styles.colorBlue100!,
  blue300: styles.colorBlue300!,
  blue600: styles.colorBlue600!,
  blue800: styles.colorBlue800!,
  navy: styles.colorNavy!,
  black: styles.colorBlack!,
};

/** Human label fallback for the icon-only swatch (capitalised colour name). */
const COLOR_LABEL: Record<ColorDotColor, string> = {
  gray: 'Gray',
  blue: 'Blue',
  orange: 'Orange',
  red: 'Red',
  green: 'Green',
  yellow: 'Yellow',
  purple: 'Purple',
  sky: 'Sky',
  pink: 'Pink',
  teal: 'Teal',
  blue50: 'Blue 50',
  blue100: 'Blue 100',
  blue300: 'Blue 300',
  blue600: 'Blue 600',
  blue800: 'Blue 800',
  navy: 'Navy',
  black: 'Black',
};

/**
 * ColorSwatch — a 24×24 selectable colour swatch.
 *
 * Radio semantics: a transparent native `<input type="radio">` captures clicks
 * and the keyboard (Space to select, Arrow/Home/End roving when grouped by
 * `name`), while the visual disc is an `aria-hidden` overlay. The Figma
 * `State=Selected` maps to the native `checked`; `State=Hover` is the CSS
 * `:hover`; `State=Disabled` is the native `disabled`.
 */
export const ColorSwatch = forwardRef<HTMLInputElement, ColorSwatchProps>(
  (
    {
      color = 'gray',
      size = 'md',
      fill,
      disabled,
      className,
      'aria-label': ariaLabel,
      'aria-labelledby': ariaLabelledby,
      onChange,
      onCheckedChange,
      ...rest
    },
    ref,
  ) => (
    <span
      className={clsx(styles.root, COLOR_CLASS[color], size === 'lg' && styles.sizeLg, className)}
      style={fill ? ({ '--cmp-fill': fill } as CSSProperties) : undefined}
    >
      <input
        ref={ref}
        type="radio"
        className={styles.input}
        disabled={disabled}
        aria-label={ariaLabel ?? (ariaLabelledby ? undefined : COLOR_LABEL[color])}
        aria-labelledby={ariaLabelledby}
        onChange={(event) => {
          onChange?.(event);
          onCheckedChange?.(event.target.checked);
        }}
        {...rest}
      />
      <span className={styles.dot} aria-hidden="true" />
    </span>
  ),
);

ColorSwatch.displayName = 'ColorSwatch';
