import { IconBase } from '../../../Icon/IconBase';
import { IconTile, type IconTileIntent } from '../../../IconTile';
import type { IconSource } from '@orvain/icons';
import { styles } from './styles';

const INTENT: Record<NonNullable<IconSquareProps['tone']>, IconTileIntent> = {
  ink: 'neutral',
  blue: 'brand',
  violet: 'purple',
  green: 'success',
  orange: 'warning',
  discord: 'neutral',
  grey: 'neutral',
};
const SIZE = { lg: 36, md: 32, sm: 28, xs: 24 } as const;
const GLYPH = { lg: 18, md: 17, sm: 15, xs: 12 } as const;

/** An icon on a flat tone square (no gradient): the shared IconTile `tone` look (`grey` is the outline square). */
export interface IconSquareProps {
  icon?: IconSource | undefined;
  tone?: 'ink' | 'blue' | 'violet' | 'green' | 'orange' | 'discord' | 'grey' | undefined;
  size?: 'lg' | 'md' | 'sm' | 'xs' | undefined;
}

export function IconSquare({ icon, tone = 'ink', size = 'lg' }: IconSquareProps) {
  // `.sq` is the hook the panels' layouts size and place it by; `.toneDiscord` + `.discord` are the brand fill.
  return (
    <IconTile appearance={tone === 'grey' ? 'outline' : 'tone'} intent={INTENT[tone]} size={SIZE[size]} className={tone === 'discord' ? `${styles.sq} ${styles.toneDiscord} ${styles.discord}` : styles.sq}>
      <>{icon ? <IconBase icon={icon} size={GLYPH[size]} /> : null}</>
    </IconTile>
  );
}
