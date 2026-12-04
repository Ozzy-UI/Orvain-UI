import { formatPageCount } from '@orvain/utils';
import { NarrowDash } from '../../../NarrowDash';
import { RollText } from '../../../RollText';

export interface RangeProps {
  from: number;
  to: number;
  /** The two numbers roll into place when they change: up when the page went forward, down when it went back. */
  roll?: 'up' | 'down' | undefined;
}

/** A range of page counts with the narrow dash: 181–200. */
export function Range({ from, to, roll }: RangeProps) {
  return (
    <>
      {roll ? <RollText value={formatPageCount(from)} direction={roll} /> : formatPageCount(from)}
      <NarrowDash />
      {roll ? <RollText value={formatPageCount(to)} direction={roll} /> : formatPageCount(to)}
    </>
  );
}
