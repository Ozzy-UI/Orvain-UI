import { forwardRef, useId, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { iconKbdChevronDown, type IconDefinition } from '@orvain/icons';
import { IconBase } from '../Icon/IconBase';
import { defaultFieldHeight, type FieldHeight } from '@orvain/utils';
import type { IconProps } from '../Icon';
import styles from '@orvain/styles/components/FieldTrigger/FieldTrigger.module.css';

/**
 * @deprecated Use a pixel height: `xs` = `40`, `sm` = `48`, `md` = `60`, `lg` = `68`
 * (the same fields).
 */
export type FieldTriggerSize = 'xs' | 'sm' | 'md' | 'lg';

/** Field height in px: the text-field scale (32 / 36 / 40 / 44 / 48 / 60) plus 68. */
export type FieldTriggerHeight = FieldHeight | 68;

/** `field` (default): the text field's box. `compact`: Figma "Compact Dropdowns for
 *  Inputfield [1.0]" (4837:4381): a 40px borderless flag · text · arrow chip
 *  that sizes to its content (at least 152px), as PhoneNumberField embeds it. */
export type FieldTriggerLook = 'field' | 'compact';

/** Validation state — tints the border, which survives hover, open and focus. */
export type FieldTriggerState = 'default' | 'error' | 'success' | 'warning';

/** Forces an interaction look (Storybook / regression); real pointer and
 *  keyboard interaction drive the same visuals. `active` is the open look. */
export type FieldTriggerForcedState = 'hover' | 'active' | 'focused';

/** The kind of panel the trigger opens (`aria-haspopup`). */
export type FieldTriggerPopup = 'dialog' | 'menu' | 'listbox' | 'grid' | 'tree';

export interface FieldTriggerProps
  extends Omit<
    ButtonHTMLAttributes<HTMLButtonElement>,
    'value' | 'placeholder' | 'type' | 'aria-haspopup' | 'aria-expanded' | 'aria-controls'
  > {
  /** Field height in px: `32`, `36`, `40`, `44` (default), `48`, `60` or `68`.
   *  The names `xs` (40), `sm` (48), `md` (60) and `lg` (68) still work but are deprecated.
   *  With `look="compact"` a pixel height sizes the chip to the field beside it (default 40). */
  size?: FieldTriggerHeight | FieldTriggerSize;
  /** `field` (default) or `compact` (the borderless 40px chip of Compact Field Dropdown). */
  look?: FieldTriggerLook;
  /** 20px glyph before the text (Figma "Leading Icon"). */
  leadingIcon?: ReactNode;
  /** The picked value. Empty (`null`, `undefined`, `''`) shows `placeholder`. */
  value?: ReactNode;
  /** Text shown while there is no value. */
  placeholder?: ReactNode;
  /** Show the trailing chevron. Default `true`. */
  chevron?: boolean;
  /** Chevron glyph. Default: Figma's Dropdown Input chevron at its 1.5px stroke. */
  chevronIcon?: IconDefinition;
  /** Overrides forwarded to the chevron `<Icon>`. */
  chevronIconProps?: Partial<IconProps>;
  /** `aria-haspopup`: what the trigger opens. Default `dialog`. `false` leaves it out, for a
   *  trigger that unfolds content in place (no popup). */
  haspopup?: FieldTriggerPopup | false;
  /** `aria-expanded`; also turns the chevron. Leave unset when nothing tracks it. */
  expanded?: boolean;
  /** Id of the panel; written to `aria-controls` while `expanded`. */
  controls?: string;
  /** Validation state. Default `default`. */
  state?: FieldTriggerState;
  /** Full-radius field. */
  pill?: boolean;
  /** Figma xs drop shadow. */
  shadow?: boolean;
  /** Read-only look, as Input's: the read-only surface and content colours, no hover or open fill. The trigger stays focusable; the caller decides whether it still opens. */
  readOnly?: boolean;
  /** Forces the hover / open / focused look. */
  forcedState?: FieldTriggerForcedState;
  /** `inverted` sits on an ink bar: a soft light wash, no line, light text. Default `default`. */
  tone?: 'default' | 'inverted';
  /** Content after the text (key caps, a count); it follows the chevron when both show. */
  trailing?: ReactNode;
  /** Replaces the built-in leading icon · text · chevron row. */
  children?: ReactNode;
}

const sizeClass: Record<FieldTriggerSize | FieldTriggerHeight, string | undefined> = {
  xs: styles.sizeXs,
  sm: styles.sizeSm,
  md: undefined,
  lg: styles.sizeLg,
  32: styles.size32,
  36: styles.size36,
  40: styles.sizeXs,
  44: styles.size44,
  48: styles.sizeSm,
  60: undefined,
  68: styles.sizeLg,
};

const stateClass: Record<FieldTriggerState, string | undefined> = {
  default: undefined,
  error: styles.error,
  success: styles.success,
  warning: styles.warning,
};

const forcedClass: Record<FieldTriggerForcedState, string | undefined> = {
  hover: styles.forcedHover,
  active: styles.forcedActive,
  focused: styles.forcedFocused,
};

const isEmpty = (v: ReactNode) => v === undefined || v === null || v === '' || v === false;

/**
 * FieldTrigger — a button drawn as the Figma Text Input field box that opens a
 * panel the caller owns (menu, listbox, calendar, time wheel). It carries the
 * menu-button / dialog-button ARIA (`aria-haspopup`, `aria-expanded`,
 * `aria-controls`) and turns its chevron while expanded; opening, closing,
 * keyboard handling and the panel stay with the caller.
 *
 * Naming: prefer `aria-labelledby` pointing at a visible field label. An
 * `aria-label` (a field label that is not on screen) is kept, but while the
 * built-in row shows text the button is named by that text first and the
 * label second (`aria-labelledby="<text> <self>"`, e.g. "Select a date Event
 * date"), so the name starts with what is visible (WCAG 2.5.3). A caller
 * that sets another `role` (e.g. `combobox`) keeps its `aria-label` as is.
 *
 * Callers whose Figma frame differs from the plain field tune it through the
 * `--field-trigger-*` custom properties listed in FieldTrigger.module.css.
 */
export const FieldTrigger = forwardRef<HTMLButtonElement, FieldTriggerProps>(
  (
    {
      size: sizeProp,
      look = 'field',
      leadingIcon,
      value,
      placeholder,
      chevron = true,
      chevronIcon,
      chevronIconProps,
      haspopup = 'dialog',
      expanded,
      controls,
      state = 'default',
      pill = false,
      shadow = false,
      readOnly = false,
      forcedState,
      tone = 'default',
      trailing,
      className,
      children,
      id,
      'aria-label': ariaLabel,
      'aria-labelledby': ariaLabelledBy,
      ...rest
    },
    ref,
  ) => {
    const autoId = useId();
    const buttonId = id ?? `field-trigger-${autoId}`;
    const textId = `${buttonId}-text`;
    const empty = isEmpty(value);
    // An off-screen label follows the visible text in the name (see above).
    // Only for the button role: a `role="combobox"` caller is named by its
    // label alone, its text being the value.
    const nameFromText =
      ariaLabel != null &&
      ariaLabelledBy == null &&
      rest.role == null &&
      children == null &&
      !isEmpty(empty ? placeholder : value);
    return (
      <button
        ref={ref}
        id={nameFromText ? buttonId : id}
        type="button"
        className={clsx(
          styles.root,
          look === 'compact'
            ? [styles.lookCompact, typeof sizeProp === 'number' && sizeProp !== 68 && styles[`compact${sizeProp}`]]
            : sizeClass[sizeProp ?? defaultFieldHeight],
          stateClass[state],
          pill && styles.pill,
          shadow && styles.shadow,
          readOnly && styles.readonly,
          forcedState && forcedClass[forcedState],
          tone === 'inverted' && styles.inverted,
          className,
        )}
        data-field-box=""
        data-readonly={readOnly ? '' : undefined}
        data-look={look === 'field' ? undefined : look}
        aria-haspopup={haspopup || undefined}
        aria-expanded={expanded}
        aria-controls={expanded ? controls : undefined}
        aria-label={ariaLabel}
        aria-labelledby={nameFromText ? `${textId} ${buttonId}` : ariaLabelledBy}
        {...rest}
      >
        {children ?? (
          <>
            {leadingIcon != null && (
              <span className={styles.leadingIcon} aria-hidden="true">
                {leadingIcon}
              </span>
            )}
            <span id={nameFromText ? textId : undefined} className={clsx(styles.text, empty && styles.placeholder)}>
              {empty ? placeholder : value}
            </span>
            {chevron && (
              <span className={styles.chevron} aria-hidden="true">
                <IconBase
                  icon={chevronIcon ?? iconKbdChevronDown}
                  size={look === 'compact' ? 16 : 18}
                  {...(chevronIcon ? null : { strokeWidth: look === 'compact' ? 1 : 4 / 3 })}
                  className={styles.chevronGlyph}
                  {...chevronIconProps}
                />
              </span>
            )}
            {trailing != null && <span className={styles.trailing}>{trailing}</span>}
          </>
        )}
      </button>
    );
  },
);

FieldTrigger.displayName = 'FieldTrigger';
