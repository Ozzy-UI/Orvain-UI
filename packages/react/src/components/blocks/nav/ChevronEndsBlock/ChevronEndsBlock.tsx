import { useState } from 'react';
import { pageCount } from '@orvain/utils';
import { CountLine, PagerCard, useSayEnd, usePagerState, type PagerSetProps } from '../PagerParts/PagerParts';
import { Pagination } from '../../../Pagination';
import { LiveRegion } from '../../../LiveRegion';

export type ChevronEndsBlockProps = PagerSetProps;

/**
 * Pagination, chevron ends: one grey capsule of borderless items. First and last
 * are 16px double chevrons, previous and next single ones, the current page is ink.
 * Ends fade in place with aria-disabled; phones get a five-slot window whose own 1
 * and last replace the double arrows.
 */
export function ChevronEndsBlock({ items = 388, perPage = 20, noun = 'orders', label = 'Pagination, orders', page, defaultPage = 10, onPageChange, className }: ChevronEndsBlockProps) { // sample-text
  const total = pageCount(items, perPage);
  const [cur, go] = usePagerState(total, { page, defaultPage, onPageChange });
  const [said, say] = useState('');
  const sayEnd = useSayEnd(say);
  return (
    <PagerCard className={className}>
      <Pagination variant="plain" track edgeButtons navContent="icon" focusableEnds aria-label={label} pageCount={total} page={cur} onPageChange={go} onDisabledEndPress={sayEnd} />
      <CountLine page={cur} total={total} perPage={perPage} items={items} noun={noun} />
      <LiveRegion role="status" message={said} />
    </PagerCard>
  );
}
ChevronEndsBlock.displayName = 'ChevronEndsBlock';
