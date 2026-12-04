import type { DDGlyph, DDTone } from '@orvain/utils';
import { IconTile, type IconTileIntent } from '../../../IconTile';
import { Gl } from './Gl';

/** A square's tone as an IconTile intent (the flat look). */
const TONE: Record<DDTone, IconTileIntent> = {
  ink: 'black',
  blue: 'brand',
  violet: 'purple',
  green: 'green',
  orange: 'orange',
  quiet: 'neutral',
};

export interface SquareProps {
  tone: DDTone;
  glyph: DDGlyph;
  className?: string;
}

/** A solid-hue square with a white glyph: IconTile `flat` at 32px. */
export function Square({ tone, glyph, className }: SquareProps) {
  return (
    <IconTile appearance="flat" intent={TONE[tone]} size={32} iconSize={16} className={className}>
      <Gl name={glyph} />
    </IconTile>
  );
}
