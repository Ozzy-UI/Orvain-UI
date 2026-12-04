import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';
import { clsx } from 'clsx';
import { IconTile, type IconTileIntent } from '../../../IconTile';
import { Ic } from './Ic';

export interface SqProps {
  icon: string | undefined;
  tone?: string | undefined;
  round?: boolean | undefined;
  className?: string | undefined;
}

/** The Icon Tile fills of the navbar tones (`flat` look). */
const INTENT: Record<string, IconTileIntent> = { brand: 'brand', violet: 'purple', success: 'green', warning: 'orange', quiet: 'gray' };

/** A coloured square carrying a glyph (rows, toasts, results): the base Icon Tile, `flat` look, 32px. */
export function Sq({ icon, tone, round, className }: SqProps) {
  return (
    <IconTile appearance="flat" intent={(tone && INTENT[tone]) || 'black'} size={32} iconSize={16} shape={round ? 'circle' : 'rounded'} className={clsx(styles.sq, className)}>
      <Ic n={icon} size={16} />
    </IconTile>
  );
}
