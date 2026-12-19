import { forwardRef, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { iconPopoverClose } from '@orvain/icons';
import { IconButton, type IconButtonProps } from '../components/IconButton';
import { IconBase } from '../components/Icon/IconBase';
import { enCommon } from '@orvain/utils';
import { useMessages } from './useMessages';
import styles from '@orvain/styles/internal/CloseButton.module.css';

export interface CloseButtonProps
  extends Omit<IconButtonProps, 'look' | 'icon' | 'children' | 'size' | 'intent'> {
  /** Accessible name. Defaults to `common.close` ("Close"). */
  label?: string | undefined;
  /** Tertiary icon-only scale: 2xs 24 · xs 28 · sm 36 · md 44. Defaults to `xs`. */
  size?: '2xs' | 'xs' | 'sm' | 'md';
  /** Glyph size; defaults to 16px at `2xs`, 20px otherwise. */
  glyph?: 16 | 20;
  /** `inverseOnDark` on dark surfaces (Lightbox). */
  intent?: 'neutral' | 'inverseOnDark';
  /** The block draws the button itself (its own size and colours); only the × and the name are shared. */
  unstyled?: boolean;
  /** Something drawn before the ×, inside the button (a countdown ring). */
  adornment?: ReactNode;
  /** A class for the × glyph itself, where a block sizes it with its own rule. */
  iconClassName?: string | undefined;
}

/** The one × used by overlays, banners and toasts (a tertiary IconButton matched to the FlatButton scale). */
export const CloseButton = forwardRef<HTMLButtonElement, CloseButtonProps>(
  ({ label, size = 'xs', glyph, intent = 'neutral', adornment, iconClassName, className, ...rest }, ref) => {
    const t = useMessages(enCommon);
    const g = glyph ?? (size === '2xs' ? 16 : 20);
    return (
      <IconButton
        ref={ref}
        look="tertiary"
        intent={intent}
        size={size}
        aria-label={label ?? t('common.close')}
        className={clsx(styles.close, g === 16 ? styles.glyph16 : styles.glyph20, className)}
        {...rest}
      >
        {adornment}
        <IconBase icon={iconPopoverClose} size={g} className={iconClassName} />
      </IconButton>
    );
  },
);

CloseButton.displayName = 'CloseButton';
