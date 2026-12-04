import type { IconDefinition } from '@orvain/icons';
import { IconBase } from '../../../Icon/IconBase';

export interface ProgressGlyphProps {
  glyph: IconDefinition;
  size?: number;
  strokeWidth?: number;
  className?: string;
}

/** A progress block glyph, at the blocks' 1.6 stroke. Its colour comes from the block's stylesheet. */
export function ProgressGlyph({ glyph, size = 16, strokeWidth = 1.6, className }: ProgressGlyphProps) {
  return <IconBase icon={glyph} size={size} strokeWidth={strokeWidth} className={className} color={null} />;
}
