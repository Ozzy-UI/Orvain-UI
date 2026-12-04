import { clsx } from 'clsx';
import styles from '@orvain/styles/components/blocks/groups/GroupBlocks/GroupBlocks.module.css';
import { type GroupGlyph } from './glyphs';
import { GGlyph } from './GGlyph';
export interface GroupSquareProps {
  glyph: GroupGlyph;
  tone?: 'blue' | 'violet' | 'green' | undefined;
  small?: boolean;
}


/** A flat-hue square with a white glyph. */
export function GroupSquare({
  glyph,
  tone,
  small,
}: GroupSquareProps) {
  return (
    <span
      className={clsx(
        styles.sq,
        tone === 'blue' && styles.sqBlue,
        tone === 'violet' && styles.sqViolet,
        tone === 'green' && styles.sqGreen,
        small && styles.sqSm,
      )}
      aria-hidden="true"
    >
      <GGlyph name={glyph} />
    </span>
  );
}
