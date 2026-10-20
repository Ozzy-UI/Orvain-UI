import { forwardRef } from 'react';
import { clsx } from 'clsx';
import { iconPopoverClose } from '@orvain/icons';
import { FlatButton, type FlatButtonProps } from '../components/FlatButton';
import { IconBase } from '../components/Icon/IconBase';
import styles from '@orvain/styles/internal/CloseButton.module.css';

export interface CloseButtonProps
  extends Omit<FlatButtonProps, 'variant' | 'iconOnly' | 'swapSoloIcon' | 'label' | 'children' | 'size' | 'intent'> {
  /** Accessible name. Defaults to "Close". */
  label?: string;
  /** Tertiary icon-only scale: 2xs 24 · xs 28 · sm 36 · md 44. Defaults to `xs`. */
  size?: '2xs' | 'xs' | 'sm' | 'md';
  /** Glyph size; defaults to 16px at `2xs`, 20px otherwise. */
  glyph?: 16 | 20;
  /** `inverseOnDark` on dark surfaces (Lightbox). */
  intent?: 'neutral' | 'inverseOnDark';
}

/** The one × used by overlays, banners and toasts (FlatButton tertiary, icon-only). */
export const CloseButton = forwardRef<HTMLButtonElement, CloseButtonProps>(
  ({ label = 'Close', size = 'xs', glyph, intent = 'neutral', className, ...rest }, ref) => {
    const g = glyph ?? (size === '2xs' ? 16 : 20);
    return (
      <FlatButton
        ref={ref}
        variant="tertiary"
        intent={intent}
        size={size}
        iconOnly
        label={label}
        swapSoloIcon={<IconBase icon={iconPopoverClose} size={g} />}
        className={clsx(styles.close, g === 16 ? styles.glyph16 : styles.glyph20, className)}
        {...rest}
      />
    );
  },
);

CloseButton.displayName = 'CloseButton';
