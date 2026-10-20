import {
  forwardRef,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import { clsx } from 'clsx';
import { Avatar, type AvatarProps } from '../Avatar';
import styles from '@orvain/styles/components/AvatarGroup/AvatarGroup.module.css';

/**
 * Figma "Size" property of Avatar Group [1.0] — the avatar diameter in px.
 * The counter is `size + 4` (2px ring each side).
 */
export type AvatarGroupSize = 24 | 32 | 40 | 48 | 56 | 64 | 72 | 80 | 100;

/**
 * Per-avatar config when consumers pass `avatars` as data.
 */
export type AvatarGroupItem = AvatarProps & {
  /** Stable unique identifier for list keying. Falls back to array index when omitted. */
  id?: string;
};

export interface AvatarGroupProps
  extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /**
   * Avatar configs to render.
   * Pass either this OR `children` (Avatar instances) — not both.
   */
  avatars?: ReadonlyArray<AvatarGroupItem>;
  /**
   * Figma "Size" (avatar diameter in px). Drives the avatars, overlap and
   * counter together. Omit to keep the responsive default, which follows
   * the Avatar's viewport breakpoints (32 → 100).
   */
  size?: AvatarGroupSize;
  /** Avatar instances. Use when you need per-avatar control beyond `AvatarGroupItem`. */
  children?: ReactNode;
  /** Maximum avatars displayed before collapsing into the +N counter. Figma default: 4. */
  max?: number;
  /** Whether to render the trailing +N counter when overflow is detected. */
  showMore?: boolean;
  /**
   * Total avatar count used to compute `+N`. Defaults to `avatars.length`
   * (or the count of `children` when consumer-rendered).
   */
  total?: number;
  /** Override the auto-derived counter label (e.g. "+9", "+99+"). */
  moreLabel?: string;
  className?: string;
  /** Overrides forwarded to the inner `<Avatar>`.
   *  @example <AvatarGroup avatarProps={{ variant: 'image' }} /> */
  avatarProps?: Partial<AvatarProps>;
}

function countChildren(children: ReactNode): number {
  if (children == null || children === false) return 0;
  if (Array.isArray(children)) {
    return children.reduce((acc: number, c) => acc + countChildren(c), 0);
  }
  return 1;
}

export const AvatarGroup = forwardRef<HTMLSpanElement, AvatarGroupProps>(
  (
    {
      avatars,
      children,
      size,
      max = 4,
      showMore = true,
      total,
      moreLabel,
      'aria-label': ariaLabel,
      className,
      avatarProps,
      ...rest
    },
    ref,
  ) => {
    const childArray = Array.isArray(children)
      ? children.filter((c) => c != null && c !== false)
      : children != null && children !== false
        ? [children]
        : [];

    const dataDriven = !!avatars && avatars.length > 0;
    const itemCount = dataDriven
      ? avatars.length
      : countChildren(children);

    const effectiveTotal = total ?? itemCount;
    const visibleCount = Math.min(itemCount, Math.max(0, max));
    const remaining = Math.max(0, effectiveTotal - visibleCount);
    const renderCounter = showMore && remaining > 0;
    const counterText = moreLabel ?? `+${remaining}`;

    const visibleAvatars = dataDriven
      ? (avatars ?? []).slice(0, visibleCount)
      : null;
    const visibleChildren = !dataDriven
      ? childArray.slice(0, visibleCount)
      : null;

    return (
      <span
        ref={ref}
        className={clsx(styles.root, className)}
        role="group"
        aria-label={ariaLabel ?? `${effectiveTotal} people`}
        data-size={size}
        {...rest}
      >
        {visibleAvatars?.map((item, i) => (
          <span
            key={item.id ?? i}
            className={styles.item}
            style={{ zIndex: i + 1 }}
          >
            <Avatar
              {...item}
              {...(size !== undefined ? { size } : {})}
              {...avatarProps}
            />
          </span>
        ))}
        {visibleChildren?.map((child, i) => (
          <span
            key={i}
            className={styles.item}
            style={{ zIndex: i + 1 }}
          >
            {child}
          </span>
        ))}
        {renderCounter && (
          <span
            className={styles.counter}
            data-name="More"
            role="img"
            aria-label={`${remaining} more`}
            style={{ zIndex: visibleCount + 1 }}
          >
            <span className={styles.counterLabel} aria-hidden="true">
              {counterText}
            </span>
          </span>
        )}
      </span>
    );
  },
);

AvatarGroup.displayName = 'AvatarGroup';
