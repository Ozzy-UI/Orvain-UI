import type { RefObject } from 'react';
import type { DialogInitialFocus } from '@orvain/utils';

/** Where a dialog puts focus when it opens: a ref, an element, or a CSS selector inside the dialog. */
export type InitialFocus = RefObject<HTMLElement | null> | DialogInitialFocus;

export function resolveInitialFocus(value: InitialFocus): DialogInitialFocus {
  return value && typeof value === 'object' && 'current' in value ? value.current : value;
}
