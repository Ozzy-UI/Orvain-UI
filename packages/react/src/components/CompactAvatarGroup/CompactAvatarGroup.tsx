import {
  forwardRef,
  Children,
  isValidElement,
  type HTMLAttributes,
  type ReactNode,
  type ReactElement,
} from 'react';
import { clsx } from 'clsx';
import { Avatar, avatarPersonas, type AvatarProps } from '../Avatar';
import styles from '@orvain/styles/components/CompactAvatarGroup/CompactAvatarGroup.module.css';

/**
 * Figma "Size" property of Compact Avatar Group [1.0] — the avatar diameter
 * in px. Drives the avatars, gap, "+N" text and status-badge sizes.
 */
export type CompactAvatarGroupSize = 24 | 32 | 40;

/** Pill style: solid (no stroke) or outline (1px subtle inside stroke). */
export type CompactAvatarGroupAppearance = 'solid' | 'outline';

/** Per-avatar config when consumers pass `avatars` as data. */
export type CompactAvatarGroupItem = AvatarProps & {
  /**
   * The avatar's accent colour (e.g. its memoji / illustration background).
   * Figma's "adaptive" verified badge takes this colour. Defaults to the
   * persona's badge colour for non-photo persona avatars; an explicit
   * `verifiedBadgeColor` always wins.
   */
  accentColor?: string;
};

const APPEARANCE_CLASS: Record<CompactAvatarGroupAppearance, string> = {
  solid:   styles.appearance_solid!,
  outline: styles.appearance_outline!,
};

export interface CompactAvatarGroupProps
  extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  appearance?: CompactAvatarGroupAppearance;
  /** Figma "Size" (avatar diameter in px). Figma default: 40. */
  size?: CompactAvatarGroupSize;
  /**
   * Avatar configs to render. Pass either this OR `children`, not both.
   */
  avatars?: ReadonlyArray<CompactAvatarGroupItem>;
  /** Avatar instances. Use when you need per-avatar control beyond `CompactAvatarGroupItem`. */
  children?: ReactNode;
  /** Maximum avatars displayed before collapsing the rest into the "+N" label. Figma: 3. */
  max?: number;
  /** Total avatar count used to compute "+N". Defaults to inferred. */
  total?: number;
  /** Override the auto-derived counter label (e.g. "+9", "+99+"). */
  moreLabel?: string;
  className?: string;
  /** Overrides forwarded to the inner `<Avatar>`.
   *  @example <CompactAvatarGroup avatarProps={{ variant: 'image' }} /> */
  avatarProps?: Partial<AvatarProps>;
}

function countChildren(children: ReactNode): number {
  let n = 0;
  Children.forEach(children, (c) => {
    if (c == null || c === false) return;
    n += 1;
  });
  return n;
}

/** Figma's adaptive verified badge: explicit colour → accent → persona accent. */
function resolveBadgeColor(item: AvatarProps, accentColor?: string): string | undefined {
  if (item.verifiedBadgeColor !== undefined) return item.verifiedBadgeColor;
  if (accentColor !== undefined) return accentColor;
  // Persona accent only where the persona background shows (the photo
  // variant brings its own background, so it keeps the brand colour).
  const variant = item.variant ?? 'image';
  if (item.persona && variant !== 'image') {
    return avatarPersonas[item.persona]?.verifiedBadgeColor;
  }
  return undefined;
}

export const CompactAvatarGroup = forwardRef<
  HTMLSpanElement,
  CompactAvatarGroupProps
>(
  (
    {
      appearance = 'solid',
      size = 40,
      avatars,
      children,
      max = 3,
      total,
      moreLabel,
      'aria-label': ariaLabel,
      className,
      avatarProps,
      ...rest
    },
    ref,
  ) => {
    const childArray: ReactElement<AvatarProps>[] = [];
    Children.forEach(children, (c) => {
      if (c == null || c === false) return;
      if (isValidElement(c)) childArray.push(c as ReactElement<AvatarProps>);
    });

    const dataDriven = !!avatars && avatars.length > 0;
    const itemCount = dataDriven
      ? avatars.length
      : countChildren(children);

    const visibleCount = Math.min(itemCount, Math.max(0, max));
    const effectiveTotal = total ?? itemCount;
    const remaining = Math.max(0, effectiveTotal - visibleCount);
    const renderCounter = remaining > 0 || moreLabel != null;
    const counterText = moreLabel ?? `+${remaining}`;

    const visibleAvatars = dataDriven
      ? (avatars ?? []).slice(0, visibleCount)
      : null;
    const visibleChildren = !dataDriven
      ? childArray.slice(0, visibleCount)
      : null;

    // With nothing visible (max = 0) the group is just the total, not "0 people and N more".
    const defaultAriaLabel =
      visibleCount === 0
        ? `${remaining} ${remaining === 1 ? 'person' : 'people'}`
        : `${visibleCount} ${visibleCount === 1 ? 'person' : 'people'}` +
          (remaining > 0 ? ` and ${remaining} more` : '');

    return (
      <span
        ref={ref}
        className={clsx(
          styles.root,
          APPEARANCE_CLASS[appearance],
          !renderCounter && styles.noCounter,
          visibleCount === 0 && styles.noAvatars,
          className,
        )}
        data-appearance={appearance}
        data-size={size}
        role="group"
        aria-label={ariaLabel ?? defaultAriaLabel}
        {...rest}
      >
        {/* First avatar on top (z-index n…1), kept on purpose: Figma's
            last-on-top order clips each verified badge under the next avatar. */}
        {visibleCount > 0 && (
          <span className={styles.avatars} data-name="Avatars">
            {visibleAvatars?.map(({ accentColor, ...item }, i) => {
              const badgeColor = resolveBadgeColor({ ...item, ...avatarProps }, accentColor);
              return (
                <span
                  key={i}
                  className={styles.item}
                  style={{ zIndex: visibleCount - i }}
                >
                  <Avatar
                    {...item}
                    size={size}
                    {...avatarProps}
                    {...(badgeColor !== undefined ? { verifiedBadgeColor: badgeColor } : {})}
                  />
                </span>
              );
            })}
            {visibleChildren?.map((child, i) => (
              <span
                key={i}
                className={styles.item}
                style={{ zIndex: visibleCount - i }}
              >
                {child}
              </span>
            ))}
          </span>
        )}
        {renderCounter && (
          <p
            className={styles.label}
            role="img"
            aria-label={`${remaining} more`}
          >
            {counterText}
          </p>
        )}
      </span>
    );
  },
);

CompactAvatarGroup.displayName = 'CompactAvatarGroup';
