import { clsx } from 'clsx';
import styles from '@orvain/styles/components/blocks/groups/GroupBlocks/GroupBlocks.module.css';
import { IconBase } from '../../../Icon/IconBase';
import { GROUP_GLYPHS, type GroupGlyph } from './glyphs';
export interface GGlyphProps {
  name: GroupGlyph;
  className?: string;
}


/** A block-internal glyph (a definition, never a name string). */
export function GGlyph({ name, className }: GGlyphProps) {
  return (
    <IconBase
      icon={GROUP_GLYPHS[name]}
      size={16}
      strokeWidth={1.6}
      className={clsx(styles.ic, className)}
    />
  );
}
