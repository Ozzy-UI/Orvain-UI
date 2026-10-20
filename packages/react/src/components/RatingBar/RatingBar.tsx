import { forwardRef, useRef, useState, type HTMLAttributes, type KeyboardEvent, type MutableRefObject } from 'react';
import { clsx } from 'clsx';
import { useControllableState } from '../../internal/useControllableState';
import { useListNavigation } from '../../internal/useListNavigation';
import { FormValue, useFocusOut, useFormReset, type FormAssociatedProps } from '../../internal/formField';
import { RatingBarOption } from '../RatingBarOption';
import styles from '@orvain/styles/components/RatingBar/RatingBar.module.css';

/** Figma "Rating Bar [1.0]" (5288:222) Type axis. */
export type RatingBarType = 'emoji' | 'number' | 'star' | 'heart';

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
  className?: string | undefined;
}

function optionLabel(type: RatingBarType, n: number) {
  if (type === 'star' || type === 'heart') return `${n} ${type}${n > 1 ? 's' : ''}`;
  return `Rating ${n} of ${OPTIONS.length}`;
}

/**
 * RatingBar — Figma "Rating Bar [1.0]" (5288:222). A WAI-ARIA radio group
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
    'aria-label': ariaLabel = 'Rating',
    className,
    name,
    form,
    required = false,
    onBlur,
    ...rest
  },
  ref,
) {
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
      aria-readonly={readOnly || undefined}
      aria-required={required || undefined}
      className={clsx(styles.root, className)}
      onPointerLeave={previewsHover ? () => setHovered(0) : undefined}
    >
      {OPTIONS.map((n, index) => {
        const checked = n === current;
        // Star / Heart fill every option up to the value; Emoji / Number mark the chosen cell only.
        const selected = fillsUpTo ? n <= current : checked;
        // Focus alone never checks an option: only arrows and clicks do.
        const { ref: itemRef, tabIndex } = nav.getItemProps(index);
        return (
          <RatingBarOption
            key={n}
            ref={(node) => {
              itemRef?.(node);
              if (tabIndex !== 0) return;
              tabStopRef.current = node;
              if (typeof ref === 'function') ref(node);
              else if (ref) (ref as MutableRefObject<HTMLButtonElement | null>).current = node;
            }}
            type={type}
            state={selected ? 'selected' : previewsHover && n <= hovered ? 'hover' : 'default'}
            value={n}
            emoji={emojis?.[index]}
            readOnly={readOnly}
            role="radio"
            aria-checked={checked}
            aria-label={optionLabel(type, n)}
            tabIndex={tabIndex}
            className={clsx(styles.cell, !fillsUpTo && checked && styles.cellSelected)}
            onClick={() => select(n)}
            onPointerEnter={previewsHover ? () => setHovered(n) : undefined}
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
