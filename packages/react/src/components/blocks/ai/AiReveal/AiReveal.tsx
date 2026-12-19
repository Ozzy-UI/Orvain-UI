import { createElement, forwardRef, Fragment, useEffect, useRef, type CSSProperties, type ElementType, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/blocks/ai/AiReveal/AiReveal.module.css';

export interface AiRevealProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  /** The text. `**bold**` runs are set in <b>. */
  text: string;
  /** New words fade in and settle (a stream, or a block arriving). Off shows the same words with no motion. Default true. */
  active?: boolean | undefined;
  /** The element to render. Default `span`. */
  as?: ElementType | undefined;
}

/** The most words a single batch staggers over. */
const STAGGER_MAX = 24;
const SPACE = /^\s+$/;

/**
 * AiReveal — the one calm text reveal of the AI blocks. Renders `text` word by
 * word (inline-block spans, with the spaces kept as plain text between them);
 * each new word fades in and settles a few pixels, staggered within the batch
 * that arrived. Words already shown never replay, so it is safe to grow `text`
 * while a reply streams. `**bold**` becomes <b>. Reduced motion: no animation.
 */
export const AiReveal = forwardRef<HTMLElement, AiRevealProps>(({ text, active = true, as: Tag = 'span', className, ...rest }, ref) => {
  const seen = useRef(0);
  const base = seen.current;
  let n = 0;
  const runs = text.split('**').map((run, r) => {
    const kids: ReactNode[] = run
      .split(/(\s+)/)
      .filter(Boolean)
      .map((tok, k) => {
        if (SPACE.test(tok)) return tok;
        const i = Math.min(Math.max(n - base, 0), STAGGER_MAX);
        const key = `w${n++}-${k}`;
        return createElement('span', { key, className: styles.word, style: { '--i': i } as CSSProperties }, tok);
      });
    return r % 2 ? createElement('b', { key: `r${r}` }, kids) : createElement(Fragment, { key: `r${r}` }, kids);
  });
  const total = n;
  useEffect(() => {
    seen.current = total;
  });
  return createElement(Tag, { ref, ...rest, className: clsx(styles.root, className), 'data-active': active ? '' : undefined }, runs);
});
AiReveal.displayName = 'AiReveal';
