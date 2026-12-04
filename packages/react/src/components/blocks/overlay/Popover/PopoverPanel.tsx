import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import type { PopoverLook } from './Popover';
import styles from '@orvain/styles/components/blocks/overlay/Popover/Popover.module.css';

export interface PopoverPanelProps extends HTMLAttributes<HTMLDivElement> {
  /** Draw the 17px caret. It sits on the side named by the panel's
   *  `data-side` (set by the floating engine, or by you), at
   *  `--ods-popover-caret-x` along the edge (default the middle). Default true. */
  caret?: boolean;
  /** Slide to the new place when the panel moves to another anchor. */
  glide?: boolean;
  /** `default` draws the plain Popover card (hairline, soft drop, 12px padding, no caret)
   *  for a hover card a part places itself. Default `raised`. */
  look?: PopoverLook;
  /** The element: `span` when the card sits inside a line of text (a hover card
   *  on a word in a paragraph). Default `div`. */
  as?: 'div' | 'span';
  children?: ReactNode;
}

/**
 * The Popover card on its own, for a block that places its card itself (in a
 * stage, from a scrubbed point, gliding between tiles): the `raised` look,
 * the caret and the glide, with no trigger, placement or dismiss logic. Role,
 * position, width and the enter motion are the owner's. See Popover
 * `look="raised"` for the same card anchored to a trigger. `look="default"`
 * draws the plain Popover card instead (AiCitation's hover card).
 */
export const PopoverPanel = forwardRef<HTMLDivElement, PopoverPanelProps>(function PopoverPanel(
  { caret = true, glide = false, look = 'raised', as = 'div', className, children, ...rest },
  ref,
) {
  const raised = look === 'raised';
  // a span takes the same attributes; the ref is typed for the default element
  const Tag = as as 'div';
  return (
    <Tag
      ref={ref}
      data-caret={!raised || caret ? undefined : 'off'}
      data-glide={glide ? '' : undefined}
      className={clsx(raised ? styles.raised : styles.popover, className)}
      {...rest}
    >
      {raised ? <span className={styles.caret} aria-hidden="true" /> : null}
      {children}
    </Tag>
  );
});
PopoverPanel.displayName = 'PopoverPanel';
