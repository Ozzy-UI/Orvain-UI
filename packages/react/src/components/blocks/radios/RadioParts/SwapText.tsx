import { NarrowDash } from '../../../NarrowDash';
import { rs } from './styles';

/** Text that settles in with a small rise when it changes. */
export interface SwapTextProps {
  value: string;
}

export function SwapText({ value }: SwapTextProps) {
  return (
    <span key={value} className={rs.sw}>
      <NarrowDash text={value} />
    </span>
  );
}
