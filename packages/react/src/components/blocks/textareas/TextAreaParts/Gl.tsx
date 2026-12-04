import type { TaGlyph } from '@orvain/utils';
import { taGlyphs } from './glyphs';
import { IconBase } from '../../../Icon/IconBase';

export interface GlProps {
  n: TaGlyph;
  size?: number;
  className?: string | undefined;
}

/** A glyph of the text-area blocks (drawn from the icon set). */
export function Gl({ n, size = 16, className }: GlProps) {
  return <IconBase icon={taGlyphs[n]} size={size} strokeWidth={1.6} className={className} />;
}
