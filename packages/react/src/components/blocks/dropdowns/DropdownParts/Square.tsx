import type { DDGlyph, DDTone } from '@orvain/utils';
import { IconTile, type IconTileIntent } from '../../../IconTile';
import { Gl } from './Gl';

/** A square's tone as an IconTile intent; `quiet` is the soft neutral plate, the rest are tone squares. */
const TONE: Record<Exclude<DDTone, 'quiet'>, IconTileIntent> = {
  ink: 'neutral',
  blue: 'brand',
  violet: 'purple',
  green: 'success',
  orange: 'warning',
};

export interface SquareProps {
  tone: DDTone;
  glyph: DDGlyph;
  className?: string;
}

/** A solid-hue square with a white glyph: IconTile `tone` at 32px. */
export function Square({ tone, glyph, className }: SquareProps) {
  return (
    <IconTile
      appearance={tone === 'quiet' ? 'soft' : 'tone'}
      intent={tone === 'quiet' ? 'neutral' : TONE[tone]}
      size={32}
      iconSize={16}
      className={className}
    >
      <Gl name={glyph} />
    </IconTile>
  );
}
