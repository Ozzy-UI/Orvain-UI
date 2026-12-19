import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { Text } from '../Text';
import { Badge } from '../Badge';
import styles from '@orvain/styles/components/MediaBadge/MediaBadge.module.css';

export interface MediaBadgeProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** The words. */
  children: ReactNode;
  /** In front of the words: a number, an UploadRing, an icon. Never a dot. */
  leading?: ReactNode;
  /** The stronger glass, for a bright picture. */
  strong?: boolean | undefined;
  /** `sm` (default): the small chip. `md`: larger text and padding, for captions. */
  size?: 'sm' | 'md' | undefined;
}

/**
 * MediaBadge — a soft round badge on the glass recipe, for what sits on top of
 * a picture or a film: a chapter chip, a photo name, an upload percent, a
 * caption line. A DS Badge underneath; the one glass look comes from MediaKit.
 */
export const MediaBadge = forwardRef<HTMLSpanElement, MediaBadgeProps>(({ children, leading, strong = false, size = 'sm', className, ...rest }, ref) => (
  <Badge
    ref={ref}
    appearance="onPhoto"
    pill
    size={size === 'md' ? 'lg' : 'xs'}
    type={leading ? 'leftIcon' : 'label'}
    leadingIcon={leading}
    label={size === 'md' ? <Text as="span" size={16} weight="medium" tone="inherit">{children}</Text> : children}
    {...rest}
    className={clsx(styles.glass, strong && styles.glassStrong, styles.root, className)}
  />
));
MediaBadge.displayName = 'MediaBadge';
