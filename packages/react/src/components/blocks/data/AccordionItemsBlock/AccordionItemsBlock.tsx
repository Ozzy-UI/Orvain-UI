import { AccordionItemsView, type AccordionItemsBaseProps } from '../AccordionItemsParts';

export type AccordionItemsBlockProps = AccordionItemsBaseProps;

/**
 * Accordion items, refined: one item in five dresses (bordered, numbered, split cards, badge, minimal) built from the same parts. Cards have no outline, a resting lift and a hover that tints the face; the header is the only button and the answer is a region below it.
 */
export function AccordionItemsBlock({ variant = 'bordered', type = 'multiple', mark = 'chevron', defaultOpen = [], sheet = true, ...props }: AccordionItemsBlockProps) {
  return <AccordionItemsView {...props} variant={variant} type={type} mark={mark} defaultOpen={defaultOpen} sheet={sheet} dress="refined" />;
}
