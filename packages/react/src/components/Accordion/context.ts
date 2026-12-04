import { createContext, type ButtonHTMLAttributes, type Ref } from 'react';
import type { FoldProps } from '../Fold';

/**
 * The disclosure mark: a `chevron` that turns over, a round ink `plus` that folds into a minus,
 * a plain `plusMinus` (the same fold, no disc) or `none`.
 */
export type AccordionMark = 'chevron' | 'plus' | 'plusMinus' | 'none';
/** What sits behind the mark: nothing (`plain`) or a quiet round disc (`soft`). */
export type AccordionMarkFace = 'plain' | 'soft';

/** More attributes for a section's header button: `data-*`, `aria-description`, a key handler, a `ref`. */
export type AccordionHeaderProps = ButtonHTMLAttributes<HTMLButtonElement> & { ref?: Ref<HTMLButtonElement> } & Record<`data-${string}`, string | undefined>;
/** More attributes for a section's folding region: a class, `onTransitionEnd`, `fade`. */
export type AccordionPanelProps = Omit<FoldProps, 'open' | 'id' | 'children'>;

/** What an Accordion hands down to the sections inside it. */
export interface AccordionContextValue {
  /** Whether the section with this `value` is open. */
  isOpen: (value: string) => boolean;
  /** Opens or shuts the section with this `value`. */
  toggle: (value: string) => void;
  mark: AccordionMark;
  markFace: AccordionMarkFace;
  markPosition: 'start' | 'end';
  divider: boolean;
  align: 'center' | 'start';
  rail: boolean;
  headingLevel: 2 | 3 | 4 | 5 | 6;
}

export const AccordionContext = createContext<AccordionContextValue | null>(null);
