import { clsx } from 'clsx';
import { Logo } from '../../../Asset/Logo';
import { RADIO_MARKS } from './marks';
import { rs } from './styles';

/** A payment or calendar app's logo on its tile (the logo set's Logo tile), by key. Decorative. 22 → the 24 tile,
 *  32 → the 30 tile, 40 → the 40 tile, 52 → the 40 tile grown to 52 by the tiles layout. */
export interface MarkTileProps {
  mark: string;
  size?: 22 | 32 | 40 | 52 | undefined;
  className?: string | undefined;
}

const TILE = { 22: 'sm', 32: 'md', 40: 'xl', 52: 'xl' } as const;

export function MarkTile({ mark, size = 40, className }: MarkTileProps) {
  const logo = RADIO_MARKS[mark];
  if (!logo) return null;
  return <Logo name={logo} appearance="tile" tileSize={TILE[size]} className={clsx(rs.tile, size === 52 && rs.tile52, className)} aria-hidden="true" />;
}
