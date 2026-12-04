import { forwardRef, useRef, useState, type CSSProperties, type HTMLAttributes, type KeyboardEvent, type MutableRefObject } from 'react';
import { clsx } from 'clsx';
import type { OrvainTranslate } from '@orvain/utils';
import { useControllableState } from '../../internal/useControllableState';
import { useListNavigation } from '../../internal/useListNavigation';
import { FormValue, useFocusOut, useFormReset, type FormAssociatedProps } from '../../internal/formField';
import { enDataRatingBar, enDataShared } from '@orvain/utils';
import { useMessages } from '../../internal/useMessages';
import { Asset } from '../Asset';
import { RatingBarOption } from '../RatingBarOption';
import { ratingFaceFor } from '../../internal/ratingFaces';
import styles from '@orvain/styles/components/RatingBar/RatingBar.module.css';

/** Figma "Rating Bar [1.0]" (5288:222) Type axis. */
export type RatingBarType = 'emoji' | 'number' | 'star' | 'heart';

/**
 * Look of the Emoji picker: `tray` (default, the rating blocks' look: a borderless
 * 16px-radius tray, 52px cells, 30px faces, a white thumb that slides to the pick) or
 * `grid` (Figma "Rating Bar [1.0]": a bordered 320 x 44 row of 64px cells, 20px faces) or
 * `round` (compact: five 44px round cells with 26px faces and no tray; the pick is a raised disc).
 * Number / Star / Heart always draw the grid.
 */
export type RatingBarLook = 'tray' | 'grid' | 'round';

const OPTIONS = [1, 2, 3, 4, 5];

export interface RatingBarProps
  extends FormAssociatedProps,
    Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'onBlur' | 'defaultValue'> {
  /** Form field name. Submits the rating as a string, "1".."5" (an empty string when nothing is picked). */
  name?: string;
  /** Nothing picked blocks a native form submit (constraint validation). */
  required?: boolean;
  /** Cell content. Defaults to 'emoji' (Figma default variant). */
  type?: RatingBarType;
  /** Controlled value, 1..5 (0 = nothing selected). */
  value?: number | undefined;
  /** Uncontrolled initial value. Defaults to 0. */
  defaultValue?: number;
  /** Fires with the newly selected value. */
  onValueChange?: ((value: number) => void) | undefined;
  /** Image sources for the five Emoji cells (type="emoji"). Unset cells show
   *  Figma's "Grinning Face with Smiling Eyes" (vector, from the icon registry). */
  emojis?: string[] | undefined;
  /** Shows the value but does not change it. */
  readOnly?: boolean;
  /** Emoji look: `tray` (default), `grid` or `round`. Ignored by the other types (always `grid`). */
  look?: RatingBarLook;
  /** Accessible name of each option, 1..5 (e.g. "1 of 5, Very dissatisfied"). Default: "Rating 1 of 5" / "1 star". */
  getOptionLabel?: (value: number) => string;
  /** Fires with the option under the pointer (1..5), and 0 when the pointer leaves it. */
  onHoverChange?: ((value: number) => void) | undefined;
  className?: string | undefined;
}

function optionLabel(t: OrvainTranslate, type: RatingBarType, n: number) {
  if (type === 'star') return t(n > 1 ? 'data.ratingBar.starMany' : 'data.ratingBar.starOne', { count: n });
  if (type === 'heart') return t(n > 1 ? 'data.ratingBar.heartMany' : 'data.ratingBar.heartOne', { count: n });
  return t('data.ratingBar.option', { number: n, total: OPTIONS.length });
}

/**
 * RatingBar — Figma "Rating Bar [1.0]" (5288:222); the Emoji picker defaults to the
 * rating blocks' tray (`look`). A WAI-ARIA radio group
 * of five options: roving tabindex, Arrow keys / Home / End move and select,
 * Space / Enter select (native button activation). The ref is the group's
 * tab stop (the checked option, else the first).
 */
export const RatingBar = forwardRef<HTMLButtonElement, RatingBarProps>(function RatingBar(
  {
    type = 'emoji',
    value,
    defaultValue = 0,
    onValueChange,
    emojis,
    readOnly = false,
    look = 'tray',
    getOptionLabel,
    onHoverChange,
    'aria-label': ariaLabelProp,
    'aria-labelledby': ariaLabelledby,
    className,
    style,
    name,
    form,
    required = false,
    onBlur,
    ...rest
  },
  ref,
) {
  const t = useMessages(enDataRatingBar, enDataShared);
  // A group named by a visible heading (aria-labelledby) takes no default name.
  const ariaLabel = ariaLabelProp ?? (ariaLabelledby ? undefined : t('data.shared.rating'));
  // `round` draws the tray's cells (same faces and keys) without the tray or its thumb.
  const round = look === 'round' && type === 'emoji';
  const tray = (look === 'tray' || round) && type === 'emoji';
  const [current, setCurrent, isControlled] = useControllableState({
    value,
    defaultValue,
    onChange: onValueChange,
    name: 'RatingBar value',
  });
  const fillsUpTo = type === 'star' || type === 'heart';
  const rootRef = useRef<HTMLDivElement | null>(null);
  const tabStopRef = useRef<HTMLButtonElement | null>(null);
  const focusOut = useFocusOut(onBlur, rest);
  useFormReset(rootRef, form, () => {
    if (!isControlled) setCurrent(defaultValue);
  });
  // Design decision: on the Star picker, pointing at a star
  // previews every star up to it with the Figma Hover look (unselected cells
  // only; selected stars stay orange). Keyboard needs no preview: in the APG
  // radio group, arrow keys move focus AND select, so the fill already follows.
  const [hovered, setHovered] = useState(0);
  const previewsHover = type === 'star' && !readOnly;

  const select = (n: number) => {
    if (!readOnly) setCurrent(n);
  };

  // APG radio group: arrows (wrapping) and Home / End move focus and check.
  // The checked option is the tab stop, else the first one.
  const nav = useListNavigation({
    count: OPTIONS.length,
    activeIndex: current - 1,
    onActiveIndexChange: (index) => select(index + 1),
    orientation: 'both',
    // Nothing checked: arrows move on from the focused first option.
    fallbackToFirst: true,
  });

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (!readOnly) nav.onKeyDown(event);
  };

  return (
    <div
      {...rest}
      ref={rootRef}
      {...focusOut}
      role="radiogroup"
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledby}
      aria-readonly={readOnly || undefined}
      aria-required={required || undefined}
      className={clsx(styles.root, tray && (round ? styles.round : styles.tray), tray && current >= 1 && styles.trayPicked, tray && readOnly && styles.trayReadOnly, className)}
      style={tray ? ({ ...style, '--rating-bar-index': Math.max(current - 1, 0) } as CSSProperties) : style}
      onPointerLeave={previewsHover ? () => setHovered(0) : undefined}
    >
      {tray && !round ? <span className={styles.thumb} aria-hidden="true" /> : null}
      {OPTIONS.map((n, index) => {
        const checked = n === current;
        // Star / Heart fill every option up to the value; Emoji / Number mark the chosen cell only.
        const selected = fillsUpTo ? n <= current : checked;
        // Focus alone never checks an option: only arrows and clicks do.
        const { ref: itemRef, tabIndex } = nav.getItemProps(index);
        const setRef = (node: HTMLButtonElement | null) => {
          itemRef?.(node);
          if (tabIndex !== 0) return;
          tabStopRef.current = node;
          if (typeof ref === 'function') ref(node);
          else if (ref) (ref as MutableRefObject<HTMLButtonElement | null>).current = node;
        };
        const label = getOptionLabel ? getOptionLabel(n) : optionLabel(t, type, n);
        const hover = onHoverChange
          ? { onPointerEnter: () => onHoverChange(n), onPointerLeave: () => onHoverChange(0) }
          : {};
        if (tray) {
          // Tray cell: a 52px button with a 30px face; the thumb under the pick is the selected look.
          const src = emojis?.[index];
          return (
            <button
              key={n}
              ref={setRef}
              type="button"
              role="radio"
              aria-checked={checked}
              aria-label={label}
              tabIndex={tabIndex}
              className={styles.trayCell}
              onClick={() => select(n)}
              onKeyDown={handleKeyDown}
              {...hover}
            >
              <span className={styles.face} aria-hidden="true">
                {src ? <img src={src} alt="" /> : <Asset asset={ratingFaceFor(n)} size={30} />}
              </span>
            </button>
          );
        }
        return (
          <RatingBarOption
            key={n}
            ref={setRef}
            type={type}
            state={selected ? 'selected' : previewsHover && n <= hovered ? 'hover' : 'default'}
            value={n}
            emoji={emojis?.[index]}
            readOnly={readOnly}
            role="radio"
            aria-checked={checked}
            aria-label={label}
            tabIndex={tabIndex}
            className={clsx(styles.cell, !fillsUpTo && checked && styles.cellSelected)}
            onClick={() => select(n)}
            onPointerEnter={() => {
              if (previewsHover) setHovered(n);
              onHoverChange?.(n);
            }}
            {...(onHoverChange ? { onPointerLeave: () => onHoverChange(0) } : {})}
            onKeyDown={handleKeyDown}
          />
        );
      })}
      <FormValue
        name={name}
        form={form}
        value={current >= 1 ? String(current) : ''}
        required={required}
        onFocusRequest={() => tabStopRef.current?.focus()}
      />
    </div>
  );
});
