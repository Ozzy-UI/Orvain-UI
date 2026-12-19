import { ref, watch, type Ref } from 'vue';
import { enNavigationPager } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import type { PaginationEndKind } from '../../../Pagination/Pagination.vue';

/** The direction of the last page change and the page it left: 1 forward, -1 back, 0 none yet. */
export function usePageMotion(page: Ref<number>): Ref<{ dir: 1 | -1 | 0; prev: number }> {
  const state = ref<{ dir: 1 | -1 | 0; prev: number }>({ dir: 0, prev: page.value });
  watch(page, (now, was) => {
    state.value = { dir: now > was ? 1 : -1, prev: was };
  });
  return state;
}

/** A message split around a placeholder, so a styled piece (the narrow-dash range, a bold id) can sit inside translated words. */
export function splitMessage(message: string): [string, string] {
  const [before = '', after = ''] = message.split('\u0000');
  return [before, after];
}

/** An option in a pager listbox. */
export interface ListboxRow {
  value: number;
  /** Visible main text. */
  label: string;
  /** The text type-ahead matches against. */
  text: string;
  /** Muted second line. */
  meta?: string | undefined;
  /** Muted trailing text: words, or a record range written with the narrow dash. */
  end?: string | { from: number; to: number } | undefined;
}

/** Says "Already on the first page" / "…last page" when a dead end of the row is pressed. */
export function useSayEnd(said: Ref<string>): (kind: PaginationEndKind) => void {
  const t = useMessages(enNavigationPager);
  return (kind) => {
    said.value = t(kind === 'first' || kind === 'previous' ? 'navigation.pager.alreadyFirst' : 'navigation.pager.alreadyLast');
  };
}

/** Popup widths of the pager lists, from the spacing scale (260 and 340 at the base scale): the page list, and the by-name finder. */
export const POP_WIDTH = 'calc(var(--orvain-global-spacing-20) * 3.25px)';
export const POP_WIDTH_WIDE = 'calc(var(--orvain-global-spacing-20) * 4.25px)';
