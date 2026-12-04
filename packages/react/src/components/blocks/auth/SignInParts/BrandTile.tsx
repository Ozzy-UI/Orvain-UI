import { Logo } from '../../../Asset/Logo';

export interface BrandTileProps {
  small?: boolean;
}

/** The Orvain logo on the shared Logo tile (44px, or 30px when `small`). */
export function BrandTile({ small = false }: BrandTileProps) {
  return <Logo name="orvain" appearance="tile" tileTone="light" tileSize={small ? 'md' : '2xl'} aria-hidden="true" />;
}
