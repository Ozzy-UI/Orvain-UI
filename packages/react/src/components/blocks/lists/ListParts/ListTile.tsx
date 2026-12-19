import type { IconSource } from '@orvain/icons';
import { IconBase } from '../../../Icon/IconBase';
import { IconTile, type IconTileIntent } from '../../../IconTile';
import type { ListTone } from './types';

const INTENT: Record<ListTone, IconTileIntent> = { ink: 'neutral', grey: 'neutral', brand: 'brand', success: 'success', danger: 'error' };
const SIZE = { md: 36, sm: 28 } as const;
const GLYPH = { md: 18, sm: 15 } as const;

/** An icon in a rounded square: the shared IconTile `tone` look. Internal to the list blocks. */
export interface ListTileProps {
  icon: IconSource;
  tone?: ListTone;
  size?: 'md' | 'sm';
}

export function ListTile({ icon, tone = 'ink', size = 'md' }: ListTileProps) {
  return (
    <IconTile appearance={tone === 'grey' ? 'soft' : 'tone'} intent={INTENT[tone]} size={SIZE[size]}>
      <IconBase icon={icon} size={GLYPH[size]} />
    </IconTile>
  );
}
