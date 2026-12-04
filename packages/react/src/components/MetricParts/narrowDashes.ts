import { Children, Fragment, createElement, isValidElement, type ReactNode } from 'react';
import { NarrowDash } from '../NarrowDash';

/** Text with its en dashes drawn by NarrowDash ("Jan–Oct"). Other nodes pass through: metric labels can hold nodes, NarrowDash's `text` takes a string. A plain helper (the Vue side is the NarrowSlot render function). */
export function narrowDashes(content: ReactNode): ReactNode {
  if (typeof content === 'string') {
    if (!content.includes('–')) return content;
    return createElement(NarrowDash, { text: content });
  }
  if (Array.isArray(content)) return Children.map(content, (c) => narrowDashes(c));
  if (isValidElement(content) && content.type === Fragment) return narrowDashes((content.props as { children?: ReactNode }).children);
  return content;
}
