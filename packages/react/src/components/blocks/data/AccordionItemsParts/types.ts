import type { ReactNode } from 'react';
import type { AccordionItem } from '@orvain/utils';

/** The header thumbnail of an accordion item. */
export interface AccordionItemMedia {
  src: string;
  /** Usually `''` (the default): the title already names the item. */
  alt?: string | undefined;
  /** Where the photo is cropped to, as a CSS object-position ("50% 62%"). */
  position?: string | undefined;
}

/** An accordion item, plus the header and body options that take markup. */
export interface AccordionItemsItem extends AccordionItem {
  /** A second line under the title in the header ("Uluwatu, Bali"). */
  subtitle?: string | undefined;
  /** A small photo on the header row, after the lead: a plain image inside the header button (nothing interactive), which gives way while the item is open. */
  media?: AccordionItemMedia | undefined;
  /** Content at the end of the header, before the mark (a price, a count). Keep it non-interactive: it sits inside the header button. */
  trailing?: ReactNode;
  /** Free-form body under the answer paragraphs (a photo, a rating, a button). Pass `body: []` to use it alone. */
  content?: ReactNode;
}
