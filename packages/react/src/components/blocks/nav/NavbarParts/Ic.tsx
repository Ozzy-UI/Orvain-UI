import { IconBase } from '../../../Icon/IconBase';
import { NAV_ICONS } from './icons';

export interface IcProps {
  n: string | undefined;
  size?: number;
  className?: string | undefined;
}

/** A navbar glyph at the blocks' 1.6 stroke. */
export function Ic({ n, size = 16, className }: IcProps) {
  return <IconBase icon={n ? NAV_ICONS[n] : undefined} size={size} strokeWidth={1.6} className={className} />;
}
