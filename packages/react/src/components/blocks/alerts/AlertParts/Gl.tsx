import { IconBase } from '../../../Icon/IconBase';
import { ALERT_GLYPHS, type AlertGlyphName } from './glyphs';

export interface GlProps {
  n: string;
  size?: number;
  className?: string | undefined;
}

/** A glyph of the alert, toast and insight blocks: an internal definition drawn through IconBase at the blocks' 1.6 stroke. */
export function Gl({ n, size = 24, className }: GlProps) {
  const icon = ALERT_GLYPHS[n as AlertGlyphName];
  return <IconBase icon={icon} size={size} strokeWidth={1.6} className={className} />;
}
