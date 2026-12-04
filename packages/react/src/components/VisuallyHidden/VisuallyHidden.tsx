import { forwardRef, type ElementType, type LabelHTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/VisuallyHidden/VisuallyHidden.module.css';

/** How a live VisuallyHidden is read out: `true` is `polite`. */
export type VisuallyHiddenLive = boolean | 'polite' | 'assertive';

export interface VisuallyHiddenProps extends Omit<LabelHTMLAttributes<HTMLElement>, 'role'> {
  /** The words only a screen reader gets. */
  children?: ReactNode;
  /**
   * Make it a live region: a screen reader reads its text out when it
   * changes. `polite` (or `true`) waits for a pause, `assertive` interrupts.
   * A live region is a `div` with `role="status"` (`role="alert"` when
   * assertive) unless `as` or `role` say otherwise. Default off.
   */
  live?: boolean | 'polite' | 'assertive' | undefined;
  /** The tag to draw. Default `span`, or `div` when `live`. */
  as?: string | undefined;
  /**
   * The ARIA role. Left out, a live region takes `status` / `alert`; `null`
   * draws no role at all (a bare `aria-live` region).
   */
  role?: string | null | undefined;
}

/**
 * VisuallyHidden — text that a screen reader reads but the page does not show:
 * the name of a dots-only button ("Sending request"), the sentence behind a
 * drawn route or a label before a figure. It never moves the layout. With
 * `live` it is a live region and is read out when its text changes ("Slide 3
 * of 8", "Saved to your list"): keep it mounted and change its text, since a
 * region added together with its text is often not read.
 */
export const VisuallyHidden = forwardRef<HTMLElement, VisuallyHiddenProps>(function VisuallyHidden(
  { live = false, as, role, className, children, ...rest },
  ref,
) {
  const politeness = live === true ? 'polite' : live || undefined;
  const Tag = (as ?? (politeness ? 'div' : 'span')) as ElementType;
  const liveRole = politeness === 'assertive' ? 'alert' : 'status';
  const resolvedRole = role === null ? undefined : (role ?? (politeness ? liveRole : undefined));
  return (
    <Tag ref={ref} className={clsx(styles.root, className)} role={resolvedRole} aria-live={politeness} {...rest}>
      {children}
    </Tag>
  );
});
