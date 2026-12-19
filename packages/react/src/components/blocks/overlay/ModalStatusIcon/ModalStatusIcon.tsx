import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { IconBase } from '../../../Icon/IconBase';
import { iconModalConfigure, iconStatusError, iconStatusInfo, iconStatusSuccess, iconStatusWarning, type IconDefinition } from '@orvain/icons';
import styles from '@orvain/styles/components/blocks/overlay/ModalStatusIcon/ModalStatusIcon.module.css';

/** Figma "Modal Icons" Type axis. `default` is the neutral (settings) glyph. */
export type ModalStatusIconType = 'default' | 'error' | 'warning' | 'success' | 'info';

export interface ModalStatusIconProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** Figma Type — neutral `default` or a status tone. Defaults to 'default'. */
  type?: ModalStatusIconType;
  /** `true` draws the status tile (44px, radius lg, 22px glyph); `false` the bare glyph. Defaults to false. */
  container?: boolean;
  /** Replaces the type's glyph (Figma "swap icon"). Size it to 22px (container) or 24px (bare). */
  icon?: ReactNode;
}

/* Status types draw the website's 1.5px outline glyphs (approved
   website-blocks change; Figma draws filled ones): 20px in the
   container (22px tile glyph), 24px bare. `default` keeps Figma's 20-unit settings glyph. */
const GLYPH: Record<ModalStatusIconType, { name: IconDefinition; bare: IconDefinition; bareSize: number }> = {
  default: { name: iconModalConfigure, bare: iconModalConfigure, bareSize: 20 },
  error:   { name: iconStatusError,    bare: iconStatusError,    bareSize: 24 },
  warning: { name: iconStatusWarning,  bare: iconStatusWarning,  bareSize: 24 },
  success: { name: iconStatusSuccess,  bare: iconStatusSuccess,  bareSize: 24 },
  info:    { name: iconStatusInfo,     bare: iconStatusInfo,     bareSize: 24 },
};

/**
 * Figma "Modal Icons" — the decorative glyph a modal header leads with.
 * Hidden from assistive tech: the tone must also be conveyed by the title.
 */
export const ModalStatusIcon = forwardRef<HTMLSpanElement, ModalStatusIconProps>(
  ({ type = 'default', container = false, icon, className, ...rest }, ref) => {
    const glyph = GLYPH[type];
    return (
      <span
        ref={ref}
        className={clsx(
          styles.root,
          container && styles.tile,
          className,
        )}
        data-type={type}
        aria-hidden="true"
        {...rest}
      >
        {icon ?? (
          <IconBase
            icon={container ? glyph.name : glyph.bare}
            size={container ? 22 : glyph.bareSize}
          />
        )}
      </span>
    );
  },
);
ModalStatusIcon.displayName = 'ModalStatusIcon';
