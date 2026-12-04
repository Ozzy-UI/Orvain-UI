import { enNavigationPager, formatPageCount, pageRecords } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import styles from '@orvain/styles/components/blocks/nav/PagerBlocks/PagerBlocks.module.css';
import { Range } from './Range';
export interface CountLineProps {
  page: number;
  total: number;
  perPage: number;
  items: number;
  noun: string;
}


/** "Page <b>10</b> of 20 · 181–200 of 388 orders". */
export function CountLine({
  page,
  total,
  perPage,
  items,
  noun,
}: CountLineProps) {
  const t = useMessages(enNavigationPager);
  const { from, to } = pageRecords(page, perPage, items);
  const [before, after] = t('navigation.pager.pageOfTotal', {
    page: '\u0000',
    total: formatPageCount(total),
  }).split('\u0000');
  return (
    <p className={styles.count} aria-live="polite">
      {before}
      <b>{formatPageCount(page)}</b>
      {after}
      <span className={styles.dot}>·</span>
      <Range from={from} to={to} /> {t('navigation.pager.of', { total: formatPageCount(items) })}
      {noun ? ` ${noun}` : null}
    </p>
  );
}
