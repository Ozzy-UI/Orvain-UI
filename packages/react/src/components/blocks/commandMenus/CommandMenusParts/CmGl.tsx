import type { CmGlyphKey } from '@orvain/utils';
import styles from '@orvain/styles/components/blocks/commandMenus/CommandMenus/CommandMenus.module.css';
import { IconBase } from '../../../Icon/IconBase';
import { CM_GLYPHS } from './icons';

export interface CmGlProps {
  name: CmGlyphKey;
  className?: string | undefined;
  size?: number;
}

/** A block-internal glyph (a definition, never a name string). Its colour comes from `--cm-gl`:
 *  the icon draws with an inline `currentColor`, which a plain `color` rule cannot beat. */
export function CmGl({ name, className, size = 16 }: CmGlProps) {
  return (
    <IconBase
      icon={CM_GLYPHS[name]}
      size={size}
      strokeWidth={1.6}
      color="var(--cm-gl, currentColor)"
      className={className ?? styles.ic}
    />
  );
}
