/* eslint-disable jsx-a11y/interactive-supports-focus -- APG composite widget: one swatch holds the tab stop, the group only handles the arrow keys */
import { forwardRef, type CSSProperties, type HTMLAttributes, type KeyboardEvent } from 'react';
import { clsx } from 'clsx';
import { walkIndex } from '@orvain/utils';
import styles from '@orvain/styles/components/ColorSwatchGroup/ColorSwatchGroup.module.css';

/** Space between the swatches: `xs` 4px, `sm` 6px, `md` 8px, `lg` 10px. */
export type ColorSwatchGroupGap = 'xs' | 'sm' | 'md' | 'lg';

export interface ColorSwatchGroupProps extends HTMLAttributes<HTMLDivElement> {
  /** Swatches per line. Set: a grid of equal columns with each swatch centred in
   *  its cell (a ramp of nine tones). Unset: one row that wraps. The Up and Down
   *  arrows move by this many swatches. */
  columns?: number;
  /** Space between the swatches. @default 'md' */
  gap?: ColorSwatchGroupGap;
  /** The arrows go round from the last swatch to the first and back. @default true */
  wrap?: boolean;
  /** No layout of its own: the children bring their rows (several ramps with
   *  headings, a palette with its own grid). The group keeps the role and the
   *  keys; `columns` then only steers the Up and Down arrows. @default false */
  bare?: boolean;
  /** Fires when an arrow key, Home or End moves to another swatch, with its
   *  place in the group (0 is the first). Pick that swatch here. */
  onMove?: (index: number) => void;
}

const GAP_CLASS: Record<ColorSwatchGroupGap, string | undefined> = {
  xs: styles.gapXs,
  sm: styles.gapSm,
  md: undefined,
  lg: styles.gapLg,
};

/**
 * ColorSwatchGroup: a row or grid of Color Swatch radios that works as one
 * control.
 *
 * Role: `radiogroup` (name it with `aria-label` or `aria-labelledby`). Give
 * every swatch the same `name` and mark the chosen one `checked`. The arrow
 * keys move focus to the next swatch (Left / Right by one, Up / Down by a
 * line), Home and End jump to the ends, and `onMove` tells you which swatch to
 * pick. A key your own `onKeyDown` already took (it stopped the default) is
 * left alone.
 */
export const ColorSwatchGroup = forwardRef<HTMLDivElement, ColorSwatchGroupProps>(
  ({ columns, gap = 'md', wrap = true, bare = false, onMove, className, style, onKeyDown, children, ...rest }, ref) => {
    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
      onKeyDown?.(event);
      if (event.defaultPrevented) return;
      const current = (event.target as HTMLElement).closest('input');
      if (!current) return;
      const radios = Array.from(event.currentTarget.querySelectorAll<HTMLInputElement>('input[type="radio"]:not(:disabled)'));
      const index = radios.indexOf(current);
      if (index < 0) return;
      // One line: Up and Down move by one, like Left and Right.
      const cols = columns && radios.length > columns ? columns : 1;
      const next = walkIndex(event.key, index, radios.length, { cols, wrap });
      if (next == null) return;
      event.preventDefault();
      if (next === index) return;
      radios[next]?.focus();
      onMove?.(next);
    };
    return (
      <div
        ref={ref}
        role="radiogroup"
        className={clsx(!bare && styles.root, !bare && columns != null && styles.grid, !bare && GAP_CLASS[gap], className)}
        style={!bare && columns != null ? ({ ...style, '--cmp-columns': String(columns) } as CSSProperties) : style}
        onKeyDown={handleKeyDown}
        {...rest}
      >
        {children}
      </div>
    );
  },
);

ColorSwatchGroup.displayName = 'ColorSwatchGroup';
