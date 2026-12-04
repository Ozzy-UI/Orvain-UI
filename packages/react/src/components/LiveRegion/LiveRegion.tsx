import type { HTMLAttributes } from 'react';
import { VisuallyHidden } from '../VisuallyHidden';

export interface LiveRegionProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** What a screen reader reads out when it changes. */
  message: string;
  /** `polite` waits for a pause, `assertive` interrupts. Default `polite`. */
  politeness?: 'polite' | 'assertive' | undefined;
}

/**
 * LiveRegion — visually hidden text that a screen reader reads out when it
 * changes ("Slide 3 of 8", "Saved to your list"). Keep it mounted and change
 * `message`; a region added together with its text is often not read.
 *
 * @deprecated Use `<VisuallyHidden live>` (`live="assertive"` to interrupt).
 * LiveRegion draws the same `div` with `aria-live` and no role unless one is
 * passed.
 */
export function LiveRegion({ message, politeness = 'polite', role, ...rest }: LiveRegionProps) {
  return (
    <VisuallyHidden as="div" live={politeness} role={role ?? null} {...rest}>
      {message}
    </VisuallyHidden>
  );
}
