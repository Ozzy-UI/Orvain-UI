import { Fragment, useCallback, useState } from 'react';
import { clampPage, enNavigationPager } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import type { PaginationEndKind } from '../../../Pagination';
import styles from '@orvain/styles/components/blocks/nav/PagerBlocks/PagerBlocks.module.css';

export { styles as pagerStyles };

/** The state every pager block shares: a set of items cut into pages. */
export interface PagerSetProps {
  /** How many records the set holds. */
  items?: number | undefined;
  /** Records on one page. */
  perPage?: number | undefined;
  /** Current page (1-based); leave it out to let the block keep it. */
  page?: number | undefined;
  /** First page when the block keeps it. */
  defaultPage?: number | undefined;
  onPageChange?: ((page: number) => void) | undefined;
  /** What the records are called in the count line ("orders"). */
  noun?: string | undefined;
  /** Names the nav landmark ("Pagination, orders"). */
  label?: string | undefined;
  className?: string | undefined;
}

/** A page counter that follows `page` when given and keeps its own otherwise. */
export function usePagerState(
  total: number,
  props: Pick<PagerSetProps, 'page' | 'defaultPage' | 'onPageChange'>,
) {
  const [own, setOwn] = useState(props.defaultPage ?? 1);
  const cur = clampPage(props.page ?? own, total);
  const { onPageChange } = props;
  const go = useCallback(
    (p: number) => {
      const next = clampPage(p, total);
      if (next === cur) return;
      setOwn(next);
      onPageChange?.(next);
    },
    [cur, total, onPageChange],
  );
  return [cur, go] as const;
}

/** Says "Already on the first page" / "…last page" when a dead end of the row is pressed. */
export function useSayEnd(say: (message: string) => void) {
  const t = useMessages(enNavigationPager);
  return useCallback(
    (kind: PaginationEndKind) => say(t(kind === 'first' || kind === 'previous' ? 'navigation.pager.alreadyFirst' : 'navigation.pager.alreadyLast')),
    [say, t],
  );
}

export { Fragment };
