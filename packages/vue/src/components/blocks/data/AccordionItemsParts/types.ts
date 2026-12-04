import type { AccordionItem } from '@orvain/utils';

/** The header thumbnail of an accordion item. */
export interface AccordionItemMedia {
  src: string;
  /** Usually `''` (the default): the title already names the item. */
  alt?: string | undefined;
  /** Where the photo is cropped to, as a CSS object-position ("50% 62%"). */
  position?: string | undefined;
}

/** An accordion item, plus the header options. Markup for the header's end and the body goes in the `trailing` and `content` slots. */
export interface AccordionItemsItem extends AccordionItem {
  /** A second line under the title in the header ("Uluwatu, Bali"). */
  subtitle?: string | undefined;
  /** A small photo on the header row, after the lead: a plain image inside the header button (nothing interactive), which gives way while the item is open. */
  media?: AccordionItemMedia | undefined;
}
