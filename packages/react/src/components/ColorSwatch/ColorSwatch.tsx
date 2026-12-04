import { forwardRef, type ButtonHTMLAttributes, type CSSProperties, type InputHTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { useRadioGroup } from '../RadioGroup/RadioGroupContext';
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

/** Swatch size: `md` = Figma Color Dots 24px, `lg` = 32px (orvain.dev colour pickers), `sm` = a 14px disc in a 28px box,
 *  `xs` = 16px, for a swatch inside a chip or a line of text. */
export type ColorDotSize = 'xs' | 'sm' | 'md' | 'lg';

/** Swatch shape: `circle` (default) or `tile`, a rounded square that can also be stretched wide (a gradient preset). */
export type ColorSwatchShape = 'circle' | 'tile';

/** Colour of the ring round the chosen swatch: `color` (its own colour, default) or `ink`.
 *  Use `ink` with a `fill` that is not one plain colour (a gradient, a see-through colour). */
export type ColorSwatchRing = 'color' | 'ink';

export interface ColorSwatchProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size' | 'color'> {
  /** Figma "Color" — swatch palette (default `gray`). */
  color?: ColorDotColor;
  /** Swatch size: `md` 24px (Figma, default), `lg` 32px (orvain.dev colour pickers), `sm`, a 14px disc in a 28px box, or `xs` 16px. */
  size?: ColorDotSize;
  /** Any CSS colour drawn in place of the palette fill (e.g. a colour being edited).
   *  `color` still names the swatch for assistive tech. */
  fill?: string;
  /** Swatch shape: `circle` (default) or `tile`, a rounded square. A tile always wears the ink ring. */
  shape?: ColorSwatchShape;
  /** Ring round the chosen swatch: its own `color` (default) or `ink`. */
  ring?: ColorSwatchRing;
  /** Button mode: the swatch is a plain `<button>` (not a radio) that opens something, such as a
   *  colour picker in a popover. Give it an `aria-label`; `onClick`, `aria-haspopup` and
   *  `aria-expanded` pass through. Default `false`. */
  button?: boolean;
  /** Button mode only: draws the ink ring, for a swatch whose popover is open. */
  selected?: boolean;
  /** Fires with the next checked value when the user toggles the control
   *  (Vue `update:checked`). */
  onCheckedChange?: (checked: boolean) => void;
  /** Menu mode: the swatch is a `menuitemradio` button (not a native radio), for a colour
   *  grid inside a menu. Pass `checked` for the chosen colour; a click fires
   *  `onCheckedChange(true)`. Roving focus and arrow keys stay with the menu; the swatch is
   *  `tabIndex={-1}`. Default `false`. */
  menuItem?: boolean;
  /** Display mode: `false` draws a plain swatch in a `<span>` (no radio, no button), for a colour
   *  shown inside another control such as a DropdownMenuItem. It is hidden from assistive tech
   *  unless you give it an `aria-label` (then it is an image with that name). Default `true`. */
  interactive?: boolean;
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
 *
 * Radio-group mode: inside a `<RadioGroup>`, a swatch with a `value` takes the
 * group's name, checked state and disabled flag, and selects its value on
 * change (as `<Radio>` does), so a colour row is one named radio group.
 */
export const ColorSwatch = forwardRef<HTMLInputElement, ColorSwatchProps>(
  (
    {
      color = 'gray',
      size = 'md',
      fill,
      shape = 'circle',
      ring = 'color',
      button = false,
      selected = false,
      disabled,
      className,
      'aria-label': ariaLabel,
      'aria-labelledby': ariaLabelledby,
      onChange,
      onCheckedChange,
      menuItem = false,
      interactive = true,
      ...rest
    },
    ref,
  ) => {
    const group = useRadioGroup();
    const lookClass = clsx(
      styles.root,
      COLOR_CLASS[color],
      size === 'lg' && styles.sizeLg,
      size === 'sm' && styles.sizeSm,
      size === 'xs' && styles.sizeXs,
      shape === 'tile' && styles.shapeTile,
      (ring === 'ink' || shape === 'tile') && styles.ringInk,
    );
    if (!interactive) {
      return (
        <span
          ref={ref as unknown as React.Ref<HTMLSpanElement>}
          className={clsx(lookClass, styles.display, className)}
          style={fill ? ({ ...rest.style, '--cmp-fill': fill } as CSSProperties) : rest.style}
          id={rest.id}
          {...(ariaLabel ? { role: 'img', 'aria-label': ariaLabel } : { 'aria-hidden': true })}
        >
          <span className={styles.dot} aria-hidden="true" />
        </span>
      );
    }
    if (button) {
      const { checked: _c, defaultChecked: _d, name: _n, value: _v, readOnly: _r, required: _q, style, ...rootProps } = rest;
      return (
        <button
          {...(rootProps as ButtonHTMLAttributes<HTMLButtonElement>)}
          ref={ref as unknown as React.Ref<HTMLButtonElement>}
          type="button"
          disabled={disabled}
          aria-label={ariaLabel ?? (ariaLabelledby ? undefined : COLOR_LABEL[color])}
          aria-labelledby={ariaLabelledby}
          className={clsx(lookClass, styles.button, selected && styles.selected, className)}
          style={fill ? ({ ...style, '--cmp-fill': fill } as CSSProperties) : style}
        >
          <span className={styles.dot} aria-hidden="true" />
        </button>
      );
    }
    if (menuItem) {
      const { checked, defaultChecked: _d, name: _n, value: _v, readOnly: _r, required: _q, onClick, ...button } = rest;
      return (
        <button
          {...(button as ButtonHTMLAttributes<HTMLButtonElement>)}
          ref={ref as unknown as React.Ref<HTMLButtonElement>}
          type="button"
          role="menuitemradio"
          tabIndex={-1}
          aria-checked={!!checked}
          disabled={disabled}
          aria-label={ariaLabel ?? (ariaLabelledby ? undefined : COLOR_LABEL[color])}
          aria-labelledby={ariaLabelledby}
          className={clsx(lookClass, styles.menuItem, className)}
          style={fill ? ({ '--cmp-fill': fill } as CSSProperties) : undefined}
          onClick={(event) => {
            onClick?.(event as never);
            onCheckedChange?.(true);
          }}
        >
          <span className={styles.dot} aria-hidden="true" />
        </button>
      );
    }
    const { name, value, checked, defaultChecked, style, ...inputRest } = rest;
    const inGroup = group != null && value !== undefined;
    const selection = inGroup
      ? { name: group.name, checked: group.value === String(value) }
      : { name, checked, defaultChecked };
    return (
    <span
      className={clsx(lookClass, className)}
      style={fill ? ({ ...style, '--cmp-fill': fill } as CSSProperties) : style}
    >
      <input
        ref={ref}
        type="radio"
        className={styles.input}
        disabled={disabled || group?.disabled || undefined}
        aria-label={ariaLabel ?? (ariaLabelledby ? undefined : COLOR_LABEL[color])}
        aria-labelledby={ariaLabelledby}
        value={value}
        {...selection}
        onChange={(event) => {
          onChange?.(event);
          onCheckedChange?.(event.target.checked);
          if (inGroup && event.target.checked) group.select(String(value));
        }}
        {...inputRest}
      />
      <span className={styles.dot} aria-hidden="true" />
    </span>
    );
  },
);

ColorSwatch.displayName = 'ColorSwatch';
