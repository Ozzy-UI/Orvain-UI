import type { DDGlyph } from '@orvain/utils';
import { IconBase } from '../../../Icon/IconBase';
import { DD_GLYPHS } from './icons';

export interface GlProps {
  name: DDGlyph;
  className?: string;
}

/** A block-internal glyph (a definition, never a name string). */
export function Gl({ name, className }: GlProps) {
  return <IconBase icon={DD_GLYPHS[name]} size={16} strokeWidth={1.6} className={className} />;
}
