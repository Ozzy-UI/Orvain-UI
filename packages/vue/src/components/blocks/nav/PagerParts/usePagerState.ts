import { computed, shallowRef } from 'vue';
import { clampPage } from '@orvain/utils';

/** The state every pager block shares: a set of items cut into pages (the page is reported by `update:page` and `pageChange`). */
export interface PagerSetProps {
  /** How many records the set holds. */
  items?: number | undefined;
  /** Records on one page. */
  perPage?: number | undefined;
  /** Current page (1-based); leave it out to let the block keep it. */
  page?: number | undefined;
  /** First page when the block keeps it. */
  defaultPage?: number | undefined;
  /** What the records are called in the count line ("orders"). */
  noun?: string | undefined;
  /** Names the nav landmark ("Pagination, orders"). */
  label?: string | undefined;
}

/** A page counter that follows `page` when the parent gives it and keeps its own otherwise. */
export function usePagerState(
  total: () => number,
  props: { page?: number | undefined; defaultPage: number },
  report: (page: number) => void,
) {
  const own = shallowRef(props.defaultPage);
  const cur = computed(() => clampPage(props.page ?? own.value, total()));
  function go(p: number) {
    const next = clampPage(p, total());
    if (next === cur.value) return;
    own.value = next;
    report(next);
  }
  return { cur, go };
}
