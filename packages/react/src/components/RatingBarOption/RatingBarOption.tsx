import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { RatingCell } from '../RatingCell';

/** Figma "Rating Bar Items [1.0]" (5288:271) Type axis. */
export type RatingBarOptionType = 'emoji' | 'number' | 'star' | 'heart';

/**
 * Figma "🖱️ State" axis. `hover` forces the hover look (docs / regression);
 * the natural `:hover` gives the same look on a `default` item.
 */
export type RatingBarOptionState = 'default' | 'hover' | 'selected';

export interface RatingBarOptionProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'type'> {
  /** Cell content. Defaults to 'emoji' (Figma default variant). */
  type?: RatingBarOptionType;
  /** Figma "State" axis. Defaults to 'default'. */
  state?: RatingBarOptionState;
  /** Number shown by type="number". Defaults to 1 (Figma). */
  value?: number;
  /** Image source for type="emoji". Unset: the registry face for `value`
   *  (1 angry, 2 frowning, 3 neutral, 4 smiling, 5 grinning) from @orvain/assets. */
  emoji?: string | undefined;
  /** No hover look and a default cursor (used by a read-only RatingBar). */
  readOnly?: boolean;
}

/**
 * @deprecated Use RatingBar: this cell is its internal part (the grid look), kept
 * exported so existing imports still work.
 *
 * RatingBarOption — Figma "Rating Bar Items [1.0]" (5288:271), one cell of
 * RatingBar ("Rating Bar [1.0]"). It is RatingCell in its bar shape (outline
 * glyph, no toggle state of its own): a plain `<button>`, so give it an
 * accessible name (`aria-label`) and, inside a group, the role and checked
 * state of its pattern (RatingBar uses `role="radio"` + `aria-checked`).
 */
export const RatingBarOption = forwardRef<HTMLButtonElement, RatingBarOptionProps>(
  ({ type = 'emoji', state = 'default', value = 1, emoji, readOnly = false, ...rest }, ref) => (
    <RatingCell
      ref={ref}
      shape="bar"
      glyph="outline"
      toggle={false}
      type={type}
      active={state === 'selected'}
      state={state === 'hover' ? 'hover' : 'default'}
      value={value}
      emoji={emoji}
      readOnly={readOnly}
      {...rest}
    />
  ),
);

RatingBarOption.displayName = 'RatingBarOption';
