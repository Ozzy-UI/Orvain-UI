import type { ComputedRef, InjectionKey } from 'vue';

/**
 * The disclosure mark: a `chevron` that turns over, a round ink `plus` that folds into a minus,
 * a plain `plusMinus` (the same fold, no disc) or `none`.
 */
export type AccordionMark = 'chevron' | 'plus' | 'plusMinus' | 'none';
/** What sits behind the mark: nothing (`plain`) or a quiet round disc (`soft`). */
export type AccordionMarkFace = 'plain' | 'soft';

/** More attributes for a section's header button: `data-*`, `aria-description`, a key handler, a `ref`. */
export type AccordionHeaderProps = Record<string, unknown>;
/** More attributes for a section's folding region: a class, `onTransitionend`, `fade`. */
export type AccordionPanelProps = Record<string, unknown>;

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

export const AccordionContext: InjectionKey<ComputedRef<AccordionContextValue>> = Symbol('OrvainAccordion');
