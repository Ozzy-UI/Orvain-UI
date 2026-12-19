import { clsx } from 'clsx';
import { iconChevronDown, iconPlusMinus, type IconSource } from '@orvain/icons';
import { IconBase } from '../Icon/IconBase';
import styles from '@orvain/styles/components/DisclosureRow/DisclosureMark.module.css';

export interface DisclosureMarkProps {
  /** `chevron` turns over, `plusMinus` folds its upright away, `plusFilled` is the plus on a round ink disc. */
  kind: 'chevron' | 'plusMinus' | 'plusFilled';
  /** `soft` puts a quiet disc behind the glyph. Default `plain`. */
  face?: 'plain' | 'soft' | undefined;
  open?: boolean | undefined;
  disabled?: boolean | undefined;
  /** A still icon in place of the glyph. */
  icon?: IconSource | undefined;
  /** Glyph size in px. Default 20 for the chevron, 16 for the plus. */
  size?: number | undefined;
  /** Glyph stroke on the 24 grid. Default 1.6. */
  stroke?: number | undefined;
  /** The plain plus also turns half a circle while it folds. */
  turn?: boolean | undefined;
  /** A chevron that points along the line while closed (a mark at the start of a row). */
  along?: boolean | undefined;
  className?: string | undefined;
}

/** The disclosure mark both DisclosureRow and the Accordion header draw. Place it inside the button. */
export function DisclosureMark({ kind, face = 'plain', open = false, disabled = false, icon, size, stroke = 1.6, turn = false, along = false, className }: DisclosureMarkProps) {
  const glyph = size ?? (kind === 'chevron' ? 20 : 16);
  return (
    <span
      className={clsx(styles.mark, kind === 'plusFilled' && styles.disc, face === 'soft' && styles.soft, along && styles.along, className)}
      data-open={open ? '' : undefined}
      data-disabled={disabled ? '' : undefined}
      aria-hidden="true"
    >
      {icon !== undefined ? (
        <IconBase icon={icon} size={glyph} strokeWidth={stroke} />
      ) : kind === 'chevron' ? (
        <IconBase icon={iconChevronDown} size={glyph} strokeWidth={stroke} className={styles.chevron} />
      ) : (
        <IconBase color={null} icon={iconPlusMinus} size={glyph} strokeWidth={stroke} className={clsx(styles.plusMinus, turn && styles.turn)} />
      )}
    </span>
  );
}
