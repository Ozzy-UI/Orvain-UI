import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { iconCheck } from '@orvain/icons';
import { IconBase } from '../Icon/IconBase';
import styles from '@orvain/styles/components/AvatarStatusBadge/AvatarStatusBadge.module.css';

/** The one status badge of the library: the verified seal. Presence dots are drawn by
 *  Avatar's own `presence` prop; counts use Badge; actions use a round IconButton. */
export type AvatarStatusBadgeType = 'badge';

export interface AvatarStatusBadgeProps
  extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** Always `badge` (the verified seal). Kept so `type="badge"` stays valid. */
  type?: AvatarStatusBadgeType;
  className?: string;
  /** Override the check drawn on the seal. */
  swapIcon?: ReactNode;
  /** Override the seal fill (Figma "Brand/Surface/Default", normally #3582ff), e.g. to
   *  match the seal to the avatar's own background color. */
  accentColor?: string;
}

const SEAL_FILL = 'var(--orvain-color-brand-surface-default)';
const SEAL_INK = 'var(--orvain-color-brand-content-on-solid)';

// Verified rosette — exact Figma export (file blWtGvjhWTPe85F0nU14TE, node 4900:13602,
// "Badge" status type). ROSETTE_RIM is the white evenodd rim (outer rosette outline
// with the inner cutout as its second subpath); ROSETTE_BODY is the coloured disc
// beneath it, inset to match the rim's inner cutout.
const ROSETTE_RIM =
  'M20.3431 5.51457L18.1213 3.29274C16.9497 2.12117 15.0502 2.12117 13.8787 3.29274L11.6568 5.51457H8.51469C6.85784 5.51457 5.51469 6.85771 5.51469 8.51457V11.6567L3.29286 13.8785C2.12129 15.0501 2.12129 16.9496 3.29286 18.1212L5.51469 20.343V23.4851C5.51469 25.142 6.85783 26.4851 8.51469 26.4851H11.6568L13.8787 28.707C15.0502 29.8785 16.9497 29.8785 18.1213 28.707L20.3431 26.4851H23.4853C25.1421 26.4851 26.4853 25.142 26.4853 23.4851V20.343L28.7071 18.1212C29.8787 16.9496 29.8787 15.0501 28.7071 13.8785L26.4853 11.6567V8.51457C26.4853 6.85772 25.1421 5.51457 23.4853 5.51457H20.3431ZM19.2218 7.22167C19.4093 7.40921 19.6637 7.51457 19.9289 7.51457H23.4853C24.0375 7.51457 24.4853 7.96228 24.4853 8.51457V12.0709C24.4853 12.3361 24.5906 12.5905 24.7781 12.778L27.2929 15.2927C27.6834 15.6833 27.6834 16.3164 27.2929 16.707L24.7781 19.2217C24.5906 19.4092 24.4853 19.6636 24.4853 19.9288V23.4851C24.4853 24.0374 24.0375 24.4851 23.4853 24.4851H19.9289C19.6637 24.4851 19.4093 24.5905 19.2218 24.778L16.7071 27.2927C16.3166 27.6833 15.6834 27.6833 15.2929 27.2927L12.7781 24.778C12.5906 24.5905 12.3363 24.4851 12.071 24.4851H8.51469C7.9624 24.4851 7.51469 24.0374 7.51469 23.4851V19.9288C7.51469 19.6636 7.40933 19.4092 7.2218 19.2217L4.70708 16.707C4.31655 16.3164 4.31655 15.6833 4.70708 15.2927L7.2218 12.778C7.40933 12.5905 7.51469 12.3361 7.51469 12.0709V8.51457C7.51469 7.96228 7.96241 7.51457 8.51469 7.51457H12.071C12.3363 7.51457 12.5906 7.40921 12.7781 7.22167L15.2929 4.70696C15.6834 4.31643 16.3166 4.31643 16.7071 4.70696L19.2218 7.22167Z';

const ROSETTE_BODY =
  'M19.9288 7.51457C19.6636 7.51457 19.4092 7.40921 19.2217 7.22167L16.707 4.70696C16.3164 4.31643 15.6833 4.31643 15.2927 4.70696L12.778 7.22167C12.5905 7.40921 12.3361 7.51457 12.0709 7.51457H8.51457C7.96228 7.51457 7.51457 7.96228 7.51457 8.51457V12.0709C7.51457 12.3361 7.40921 12.5905 7.22167 12.778L4.70696 15.2927C4.31643 15.6833 4.31643 16.3164 4.70696 16.707L7.22167 19.2217C7.40921 19.4092 7.51457 19.6636 7.51457 19.9288V23.4851C7.51457 24.0374 7.96228 24.4851 8.51457 24.4851H12.0709C12.3361 24.4851 12.5905 24.5905 12.778 24.778L15.2927 27.2927C15.6833 27.6833 16.3164 27.6833 16.707 27.2927L19.2217 24.778C19.4092 24.5905 19.6636 24.4851 19.9288 24.4851H23.4851C24.0374 24.4851 24.4851 24.0374 24.4851 23.4851V19.9288C24.4851 19.6636 24.5905 19.4092 24.778 19.2217L27.2927 16.707C27.6833 16.3164 27.6833 15.6833 27.2927 15.2927L24.778 12.778C24.5905 12.5905 24.4851 12.3361 24.4851 12.0709V8.51457C24.4851 7.96228 24.0374 7.51457 23.4851 7.51457H19.9288Z';

export const STATUS_LABEL: Record<AvatarStatusBadgeType, string> = {
  badge: 'Verified',
};

export const AvatarStatusBadge = forwardRef<HTMLSpanElement, AvatarStatusBadgeProps>(
  ({ type = 'badge', 'aria-label': ariaLabel, className, swapIcon, accentColor, ...rest }, ref) => (
    <span
      ref={ref}
      className={clsx(styles.root, className)}
      data-type={type}
      role="img"
      aria-label={ariaLabel ?? STATUS_LABEL[type]}
      {...rest}
    >
      <svg
        className={styles.svg}
        width={32}
        height={32}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        focusable="false"
      >
        <path d={ROSETTE_RIM} fillRule="evenodd" fill="var(--orvain-color-surface-light)" />
        <path d={ROSETTE_BODY} fill={accentColor ?? SEAL_FILL} />
        {swapIcon ?? (
          // A 12px library check in the middle of the 32px frame. `hairline` keeps it at
          // 0.8 CSS px even when the seal is scaled down in an avatar's badge frame.
          <IconBase className={styles.hairline} icon={iconCheck} x={10} y={10} size={12} color={SEAL_INK} strokeWidth={0.8} />
        )}
      </svg>
    </span>
  ),
);

AvatarStatusBadge.displayName = 'AvatarStatusBadge';
