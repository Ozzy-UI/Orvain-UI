import { Fragment, forwardRef, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { chartColorVar, comboMatchRuns, isChartVarPaint, type ChartPaint } from '@orvain/utils';
import styles from '@orvain/styles/components/Highlight/Highlight.module.css';

/** Tint of the highlight: `accent` (the AI purple, in purple ink), `brand` or `neutral` grey;
 *  `insert` (green, underlined) or `delete` (red, struck) for a suggested change;
 *  `flag` (a faint rose wash with a dotted underline) for text someone pointed at as wrong;
 *  `match` (a light yellow wash, the text's own weight) for found text in a search list;
 *  `strong` (bold ink, no wash, padding or corner) for the matched run of a search result;
 *  `underline` (the text's own ink, a 2px brand underline, no wash) for the matched run of a filtered list. */
export type HighlightTone =
  | 'accent'
  | 'brand'
  | 'neutral'
  | 'insert'
  | 'delete'
  | 'flag'
  | 'match'
  | 'strong'
  | 'underline';

const TONE_CLASS: Record<HighlightTone, string | undefined> = {
  accent: styles.toneAccent,
  brand: styles.toneBrand,
  neutral: styles.toneNeutral,
  insert: styles.toneInsert,
  delete: styles.toneDelete,
  flag: styles.toneFlag,
  match: styles.toneMatch,
  strong: styles.toneStrong,
  underline: styles.toneUnderline,
};

export interface HighlightProps extends HTMLAttributes<HTMLElement> {
  /** Default `accent`; `match` when `query` is set. */
  tone?: HighlightTone;
  /** Paints the mark in a style's own colour instead of `tone`: a palette
   *  colour as its soft tint, or an Orvain token as given
   *  (e.g. `var(--orvain-color-success-surface-subtle)`). Pass token paints
   *  only, never a raw CSS colour. The text turns primary. */
  color?: ChartPaint;
  /** Query mode: marks every occurrence of `query` in `text` (case-insensitive)
   *  and leaves the rest as plain text, inside a `<span>`. An empty query marks nothing. */
  query?: string;
  /** Query mode: the text to search. Defaults to `children` when it is a string. */
  text?: string;
}

/** Background of a painted mark. */
const paintOf = (color: ChartPaint) => (isChartVarPaint(color) ? color : chartColorVar(color, 'soft'));

/**
 * Highlight — a tinted `<mark>` for a quoted or key run of text. Use it for
 * the passage an answer quotes or a key figure in an insight; it wraps across
 * lines with its padding and radius on every line. With `query` it marks
 * every match of a search in `text` (a search list's rows).
 */
export const Highlight = forwardRef<HTMLElement, HighlightProps>(
  ({ tone, color, query, text, className, style, children, ...rest }, ref) => {
    const t: HighlightTone = tone ?? (query != null ? 'match' : 'accent');
    const markClass = clsx(styles.root, TONE_CLASS[t], color && styles.painted);
    const markStyle = color ? ({ '--hl-bg': paintOf(color) } as CSSProperties) : undefined;
    if (query != null) {
      const source = text ?? (typeof children === 'string' ? children : '');
      const runs: ReactNode = comboMatchRuns(source, query, true).map((r, k) =>
        r.hit ? (
          <mark key={k} className={markClass} style={markStyle} data-tone={t}>
            {r.text}
          </mark>
        ) : (
          <Fragment key={k}>{r.text}</Fragment>
        ),
      );
      return (
        <span ref={ref} className={className} style={style} {...rest}>
          {runs}
        </span>
      );
    }
    return (
      <mark
        ref={ref}
        className={clsx(markClass, className)}
        style={color ? { ...markStyle, ...style } : style}
        data-tone={t}
        {...rest}
      >
        {children}
      </mark>
    );
  },
);
Highlight.displayName = 'Highlight';
