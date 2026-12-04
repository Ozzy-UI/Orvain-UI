import {
  forwardRef,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/Avatar/Avatar.module.css';
import { avatarPersonas, getPersonaAsset, type PersonaId } from './personas';
import { AvatarStatusBadge, STATUS_LABEL } from '../AvatarStatusBadge';

/** Figma "Avatar [1.0]" Size property, in px. Code only: `16` (a face inside a line of
 *  text or a small pill: one initial, no badge, no presence dot), `28` and `36` (a row
 *  face beside 36px icon tiles). */
export type AvatarSize = 16 | 20 | 24 | 28 | 32 | 36 | 40 | 48 | 56 | 64 | 72 | 80 | 100;

/**
 * Mirrors Figma's six "style?" booleans on the Avatar [1.0] component:
 * - `image`         → photo runs to the edge, no ring, no fill
 * - `imageWithBg`   → photo over the persona-coloured disc (transparent cut-outs blend in)
 * - `memoji`        → memoji image over the persona-coloured disc
 * - `illustration`  → illustration image over the persona-coloured disc
 * - `text`          → initials (persona text colour) over the persona-coloured disc
 * - `icon`          → light person silhouette over the persona-coloured disc
 *
 * Code only: `soft` → a quiet face for dense lists and menus: no outer ring, the
 * disc in a soft tint (`--avatar-bg`), an 8% hairline and small secondary-ink
 * initials; the photo takes the same disc when `src` is set.
 *
 * Legacy `mark` draws icon content on a filled disc. For AI, use AiMark.
 *
 * Without a `persona` the disc uses Figma's neutral palette (#fcfcfc / #2a2a2a).
 */
export type AvatarVariant =
  | 'image'
  | 'imageWithBg'
  | 'memoji'
  | 'illustration'
  | 'text'
  | 'icon'
  | 'soft'
  /** @deprecated for AI, use AiMark. */
  | 'mark';

/** Presence drawn as a dot cut out of the surface behind (`--avatar-cutout`): the one
 *  presence dot of the library (AvatarButton and the deprecated PresenceIndicator draw it too). */
export type AvatarPresence = 'online' | 'away' | 'busy' | 'offline';

/** Code only: a coloured disc for the initials (and the disc under a photo): the
 *  semantic tint with its own ink. `brand` blue, `violet`, `success` green,
 *  `warning` amber. For the `text` and `soft` faces; a `persona` colour wins. */
export type AvatarTone = 'brand' | 'violet' | 'success' | 'warning';

export interface AvatarProps
  extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** Avatar style.
   * @deprecated Only `variant="mark"`: for AI, use AiMark. */
  variant?: AvatarVariant;
  /** Figma Size property in px. Default `40`. Sets text size, inner ring and badge frames. */
  size?: AvatarSize;
  /** Image source for image / imageWithBg / memoji / illustration variants. */
  src?: string;
  /** Alt text for the image — falls back to `name` then aria-label. */
  alt?: string;
  /** Full name used to derive initials when `variant="text"` and `initials` is unset. */
  name?: string;
  /** Override the auto-derived initials (max 2 characters used by Figma; the 16 face shows the first one). */
  initials?: string;
  /** Named persona from the built-in persona set. When set, auto-populates src, name, initials, alt
   *  and the Figma persona colours (disc, initials, icon, verified badge). Explicit props override. */
  persona?: PersonaId;
  /** Custom icon SVG for `variant="icon"` (defaults to a person silhouette), or the
   *  mark drawn on the disc for `variant="mark"`. */
  icon?: ReactNode;
  /** Renders a `<AvatarStatusBadge type="badge">` (verified checkmark) in the
   *  top-right badge frame. Optional — omit for no badge. */
  showVerifiedBadge?: boolean;
  /** Overrides the verified badge's fill (Figma "Brand/Surface/Default") — e.g. set to
   *  the avatar's own background color instead of the default brand blue. Only applies
   *  when `showVerifiedBadge` renders the badge (ignored otherwise). Defaults to the
   *  persona's badge colour when `persona` is set. */
  verifiedBadgeColor?: string;
  /** Overrides the verified badge's check colour (default white, or the persona's check
   *  colour when `persona` is set) — e.g. #070707 on a light `verifiedBadgeColor`. */
  verifiedBadgeCheckColor?: string;
  /** @deprecated Use `presence="online"`. Kept as a wrapper: it draws the same
   *  presence dot, so every online dot in the library is one dot, one green. */
  showOnlineStatus?: boolean;
  /** A presence dot at the bottom right, cut out of the surface the face sits on
   *  (`--avatar-cutout`, white by default): `online` green, `away` amber, `busy` red,
   *  `offline` grey. Sized for the soft face (none at 20). Announced with the name. */
  presence?: AvatarPresence;
  /** Code only: tints the disc and its initials. See `AvatarTone`. */
  tone?: AvatarTone;
  /** Code only: the face takes the size of the box it sits in (a big upload stage, a ring drawn around it). `size` still picks the ring and badge scale. */
  fill?: boolean;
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
  soft:         true,
  mark:         true,
};

const NEEDS_IMAGE: Record<AvatarVariant, boolean> = {
  image:        true,
  imageWithBg:  true,
  memoji:       true,
  illustration: true,
  text:         false,
  icon:         false,
  soft:         true,
  mark:         false,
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
      persona,
      src,
      alt,
      name,
      initials,
      icon,
      showVerifiedBadge,
      verifiedBadgeColor,
      verifiedBadgeCheckColor,
      showOnlineStatus,
      presence,
      tone,
      fill,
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
    const checkColor = verifiedBadgeCheckColor ?? p?.verifiedCheckColor ?? 'var(--orvain-color-brand-content-on-solid)';
    const resolvedTopStatusIcon =
      showVerifiedBadge ? (
        <AvatarStatusBadge
          type="badge"
          swapIcon={<VerifiedCheck color={checkColor} />}
          {...(badgeColor !== undefined ? { accentColor: badgeColor } : {})}
        />
      ) : undefined;
    // `showOnlineStatus` is the old name of `presence="online"`: one dot for both.
    const dot = presence ?? (showOnlineStatus ? 'online' : undefined);
    const resolvedSrc = (src && src.length > 0)
      ? src
      : (persona ? getPersonaAsset(persona, variant) : undefined);
    const resolvedName = name ?? p?.name;
    const resolvedInitials = initials ?? p?.initials;
    const resolvedAlt = alt ?? resolvedName;
    // Two letters cannot be read on the 16 face: it shows the first one.
    const bothInitials = deriveInitials(resolvedName, resolvedInitials);
    const initialsText = size === 16 ? bothInitials.slice(0, 1) : bothInitials;
    const fallbackAlt = resolvedAlt ?? ariaLabel ?? '';
    // Append the status words for the built-in badges so online/verified
    // state is announced, not just visible. aria-hidden on the badges
    // themselves means this is the only place it's exposed.
    const status = [
      dot ? STATUS_LABEL[dot].toLowerCase() : undefined,
      showVerifiedBadge ? 'verified' : undefined,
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
        data-tone={tone}
        data-fill={fill || undefined}
        role={role}
        aria-label={role ? accessibleName : undefined}
        style={rootStyle}
        {...domProps}
      >
        {NEEDS_DISC[variant] && variant !== 'image' && (
          <span className={styles.disc} aria-hidden="true">
            {NEEDS_IMAGE[variant] && resolvedSrc && (
              <img
                className={styles.image}
                src={resolvedSrc}
                alt={fallbackAlt}
                draggable={false}
              />
            )}
            {(variant === 'text' || (variant === 'soft' && !resolvedSrc)) && initialsText && (
              // Drawn by CSS from data-initials: the disc is a picture, so its
              // letters are not page text (a button showing the face is named by
              // the person, not by "NR").
              <span className={styles.text} data-initials={initialsText} />
            )}
            {variant === 'icon' && (
              <span className={styles.icon}>{icon ?? <PersonSilhouette />}</span>
            )}
            {variant === 'mark' && icon != null && <span className={styles.icon}>{icon}</span>}
          </span>
        )}

        {variant === 'image' && (
          <span className={styles.imageOnly} aria-hidden="true">
            {resolvedSrc && (
              <img
                className={styles.image}
                src={resolvedSrc}
                alt={fallbackAlt}
                draggable={false}
              />
            )}
          </span>
        )}

        {resolvedTopStatusIcon && (
          <span className={styles.statusTop} aria-hidden="true">
            {resolvedTopStatusIcon}
          </span>
        )}
        {dot && <span className={styles.presence} data-presence={dot} aria-hidden="true" />}
      </span>
    );
  },
);

Avatar.displayName = 'Avatar';
