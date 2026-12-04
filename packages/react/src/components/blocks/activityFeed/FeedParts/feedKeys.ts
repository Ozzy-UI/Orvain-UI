import type { KeyboardEvent } from 'react';
import { rowArrows } from '../../lists/ListParts/useSlidingHighlight';

/** Arrow keys, Page Up / Page Down, Home and End between the rows of a feed. */
export function feedKeys(box: HTMLElement | null, e: KeyboardEvent): void {
  const key = e.key === 'PageDown' ? 'ArrowDown' : e.key === 'PageUp' ? 'ArrowUp' : e.key;
  const n = rowArrows(box, key, document.activeElement);
  if (n) {
    e.preventDefault();
    n.focus();
  }
}
