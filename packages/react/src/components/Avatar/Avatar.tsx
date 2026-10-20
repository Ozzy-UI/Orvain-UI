import {
  forwardRef,
  isValidElement,
  type CSSProperties,
  type HTMLAttributes,
  type ImgHTMLAttributes,
  type ReactNode,
} from 'react';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/Avatar/Avatar.module.css';
import { avatarPersonas, getPersonaAsset, type PersonaId } from './personas';
import { AvatarStatusBadge, STATUS_LABEL, type AvatarStatusBadgeType } from '../AvatarStatusBadge';

/** Figma "Avatar [1.0]" Size property, in px. */
export type AvatarSize = 24 | 32 | 40 | 48 | 56 | 64 | 72 | 80 | 100;

/**
 * Mirrors Figma's six "style?" booleans on the Avatar [1.0] component:
 * - `image`         → photo runs to the edge, no ring, no fill
 * - `imageWithBg`   → photo over the persona-coloured disc (transparent cut-outs blend in)
 * - `memoji`        → memoji image over the persona-coloured disc
 * - `illustration`  → illustration image over the persona-coloured disc
 * - `text`          → initials (persona text colour) over the persona-coloured disc
 * - `icon`          → light person silhouette over the persona-coloured disc
 *
 * Without a `persona` the disc uses Figma's neutral palette (#fcfcfc / #2a2a2a).
 */
export type AvatarVariant =
  | 'image'
  | 'imageWithBg'
  | 'memoji'
  | 'illustration'
  | 'text'
  | 'icon';

/** Extra `<img>` attributes; `src` / `alt` come from the Avatar props. */
type AvatarImgProps = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'alt'>;

export interface AvatarProps
  extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  variant?: AvatarVariant;
  /** Figma Size property in px. Default `40`. Sets text size, inner ring and badge frames. */
  size?: AvatarSize;
  /** Dims the avatar (opacity 0.4) and sets `aria-disabled`. Not a Figma state. */
  disabled?: boolean;
  /** Image source for image / imageWithBg / memoji / illustration variants. */
  src?: string;
  /** Alt text for the image — falls back to `name` then aria-label. */
  alt?: string;
  /** Full name used to derive initials when `variant="text"` and `initials` is unset. */
  name?: string;
  /** Override the auto-derived initials (max 2 characters used by Figma). */
  initials?: string;
  /** Named persona from the built-in persona set. When set, auto-populates src, name, initials, alt
   *  and the Figma persona colours (disc, initials, icon, verified badge). Explicit props override. */
  persona?: PersonaId;
  /** Custom icon SVG for `variant="icon"` (defaults to a person silhouette). */
  icon?: ReactNode;
  /** Status badge rendered at the top-right slot (Figma badge frame for the current size). */
  topStatusIcon?: ReactNode;
  /** Status badge rendered at the bottom-right slot (Figma badge frame for the current size). */
  bottomStatusIcon?: ReactNode;
  /** Convenience: renders a `<AvatarStatusBadge type="badge">` (verified checkmark) in the
   *  top-right slot. Ignored when `topStatusIcon` is set. Optional — omit for no badge. */
  showVerifiedBadge?: boolean;
  /** Overrides the verified badge's fill (Figma "Brand/Surface/Default") — e.g. set to
   *  the avatar's own background color instead of the default brand blue. Only applies
   *  when `showVerifiedBadge` renders the badge (ignored otherwise). Defaults to the
   *  persona's badge colour when `persona` is set. */
  verifiedBadgeColor?: string;
  /** Overrides the verified badge's check colour (default white, or the persona's check
   *  colour when `persona` is set) — e.g. #070707 on a light `verifiedBadgeColor`. */
  verifiedBadgeCheckColor?: string;
  /** Convenience: renders a `<AvatarStatusBadge type="online">` (green dot) in the
   *  bottom-right slot. Ignored when `bottomStatusIcon` is set. Optional — omit for no badge. */
  showOnlineStatus?: boolean;
  /** Forwarded to the underlying `<img>` for image-bearing variants. */
  imgProps?: AvatarImgProps;
  className?: string;
}

/** Default person silhouette — Figma "Icon Style": head Ø40% at (30%, 20%) with 90%
 *  opacity, body ellipse 80% × 60% from 67.5% down (clipped by the disc). */
function PersonSilhouette() {
  return (
    <svg
      className={styles.silhouette}
      viewBox="0 0 100 100"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx={50} cy={40} r={20} fill="currentColor" opacity={0.9} />
      <ellipse cx={50} cy={97.5} rx={40} ry={30} fill="currentColor" />
    </svg>
  );
}

/** Verified check — Figma "Icons/check" in the 32px badge frame, 0.8 stroke. Passed to
 *  AvatarStatusBadge as `swapIcon` so the check colour can follow the persona.
 *  `vectorEffect="non-scaling-stroke"` keeps the stroke at 0.8px even when this SVG
 *  is scaled down into a smaller avatar's badge frame (see AvatarStatusBadge). */
function VerifiedCheck({ color }: { color: string }) {
  return (
    <path
      d="M12.5 16.6 L15.125 19 L19.5 13"
      stroke={color}
      strokeWidth={0.8}
      vectorEffect="non-scaling-stroke"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  );
}

/** Spoken name of a badge passed through `topStatusIcon` / `bottomStatusIcon`: the
 *  badge's own `aria-label`, else its type's default label ("Online", "Verified" …). */
function slotStatusName(el: ReactNode): string | undefined {
  if (!isValidElement(el)) return undefined;
  const props = el.props as { 'aria-label'?: string; type?: AvatarStatusBadgeType };
  const label = props['aria-label'] ?? (props.type ? STATUS_LABEL[props.type] : undefined);
  return label?.toLowerCase();
}

function deriveInitials(name?: string, override?: string): string {
  if (override) return override.slice(0, 2);
  if (!name) return '';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '';
  const first = parts[0]!;
  if (parts.length === 1) return first.slice(0, 2).toUpperCase();
  const last = parts[parts.length - 1]!;
  return ((first[0] ?? '') + (last[0] ?? '')).toUpperCase();
}

const NEEDS_DISC: Record<AvatarVariant, boolean> = {
  image:        false,
  imageWithBg:  true,
  memoji:       true,
  illustration: true,
  text:         true,
  icon:         true,
};

const NEEDS_IMAGE: Record<AvatarVariant, boolean> = {
  image:        true,
  imageWithBg:  true,
  memoji:       true,
  illustration: true,
  text:         false,
  icon:         false,
};

/** Props that are specific to Avatar and should not be spread onto the DOM element. */
const NON_DOM_PROPS = new Set([
  'showOnlineStatus',
  'showVerifiedBadge',
  'verifiedBadgeColor',
  'verifiedBadgeCheckColor',
]);

function filterDomProps(props: Record<string, unknown>): Record<string, unknown> {
  const filtered: Record<string, unknown> = {};
  for (const key of Object.keys(props)) {
    if (!NON_DOM_PROPS.has(key)) {
      filtered[key] = props[key];
    }
  }
  return filtered;
}

export const Avatar = forwardRef<HTMLSpanElement, AvatarProps>(
  (
    {
      variant = 'image',
      size = 40,
      disabled,
      persona,
      src,
      alt,
      name,
      initials,
      icon,
      topStatusIcon,
      bottomStatusIcon,
      showVerifiedBadge,
      verifiedBadgeColor,
      verifiedBadgeCheckColor,
      showOnlineStatus,
      imgProps,
      'aria-label': ariaLabel,
      className,
      style,
      ...rest
    },
    ref,
  ) => {
    const domProps = filterDomProps(rest as Record<string, unknown>);
    const p = persona ? avatarPersonas[persona] : undefined;
    const badgeColor = verifiedBadgeColor ?? p?.verifiedBadgeColor;
    const checkColor = verifiedBadgeCheckColor ?? p?.verifiedCheckColor ?? '#ffffff';
    const resolvedTopStatusIcon =
      topStatusIcon ??
      (showVerifiedBadge ? (
        <AvatarStatusBadge
          type="badge"
          swapIcon={<VerifiedCheck color={checkColor} />}
          {...(badgeColor !== undefined ? { accentColor: badgeColor } : {})}
        />
      ) : undefined);
    const resolvedBottomStatusIcon =
      bottomStatusIcon ?? (showOnlineStatus ? <AvatarStatusBadge type="online" /> : undefined);
    const resolvedSrc = (src && src.length > 0)
      ? src
      : (persona ? getPersonaAsset(persona, variant) : undefined);
    const resolvedName = name ?? p?.name;
    const resolvedInitials = initials ?? p?.initials;
    const resolvedAlt = alt ?? resolvedName;
    const initialsText = deriveInitials(resolvedName, resolvedInitials);
    const fallbackAlt = resolvedAlt ?? ariaLabel ?? '';
    // Append the status words for the built-in badges so online/verified
    // state is announced, not just visible. aria-hidden on the badges
    // themselves means this is the only place it's exposed.
    // Badges passed as slot elements are named from their own label.
    const status = [
      showOnlineStatus ? 'online' : slotStatusName(bottomStatusIcon),
      showVerifiedBadge ? 'verified' : slotStatusName(topStatusIcon),
    ].filter(Boolean) as string[];
    const accessibleName =
      ariaLabel ?? ([resolvedName ?? resolvedAlt, ...status].filter(Boolean).join(', ') || undefined);
    // Any name (aria-label, name, alt or a status alone) makes the avatar an image:
    // `aria-label` is not allowed on a role-less span.
    const role = accessibleName ? 'img' : undefined;
    // Persona palette → CSS variables read by Avatar.module.css; consumer `style` wins.
    const rootStyle = p
      ? ({
          '--avatar-bg': p.bgColor,
          '--avatar-fg': p.textColor,
          '--avatar-icon': p.iconColor,
          ...style,
        } as CSSProperties)
      : style;

    return (
      <span
        ref={ref}
        className={clsx(styles.root, className)}
        data-variant={variant}
        data-size={size}
        role={role}
        aria-label={role ? accessibleName : undefined}
        aria-disabled={disabled || undefined}
        style={rootStyle}
        {...domProps}
      >
        {NEEDS_DISC[variant] && variant !== 'image' && (
          <span className={styles.disc} aria-hidden="true">
            {NEEDS_IMAGE[variant] && resolvedSrc && (
              <img
                {...imgProps}
                className={clsx(styles.image, imgProps?.className)}
                src={resolvedSrc}
                alt={fallbackAlt}
                draggable={imgProps?.draggable ?? false}
              />
            )}
            {variant === 'text' && initialsText && (
              <span className={styles.text}>{initialsText}</span>
            )}
            {variant === 'icon' && (
              <span className={styles.icon}>{icon ?? <PersonSilhouette />}</span>
            )}
          </span>
        )}

        {variant === 'image' && (
          <span className={styles.imageOnly} aria-hidden="true">
            {resolvedSrc && (
              <img
                {...imgProps}
                className={clsx(styles.image, imgProps?.className)}
                src={resolvedSrc}
                alt={fallbackAlt}
                draggable={imgProps?.draggable ?? false}
              />
            )}
          </span>
        )}

        {resolvedTopStatusIcon && (
          <span className={styles.statusTop} aria-hidden="true">
            {resolvedTopStatusIcon}
          </span>
        )}
        {resolvedBottomStatusIcon && (
          <span className={styles.statusBottom} aria-hidden="true">
            {resolvedBottomStatusIcon}
          </span>
        )}
      </span>
    );
  },
);

Avatar.displayName = 'Avatar';
