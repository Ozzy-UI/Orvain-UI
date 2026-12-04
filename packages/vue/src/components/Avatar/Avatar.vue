<script setup lang="ts">
import { computed } from 'vue';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/Avatar/Avatar.module.css';
import { avatarPersonas, getPersonaAsset, type PersonaId } from './personas';
import AvatarStatusBadge from '../AvatarStatusBadge/AvatarStatusBadge.vue';
import { STATUS_LABEL } from '../AvatarStatusBadge/statusLabels';
import { useAriaLabel } from '../../internal/useAriaLabel';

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

export interface AvatarProps {
  /** Avatar style.
   * @deprecated Only `variant="mark"`: for AI, use AiMark. */
  variant?: AvatarVariant;
  /** Figma Size property in px. Default `40`. Sets text size, inner ring and badge frames. */
  size?: AvatarSize;
  /** Image source for image / imageWithBg / memoji / illustration variants. */
  src?: string;
  /** Alt text for the image — falls back to `name` then `aria-label`. */
  alt?: string;
  /** Full name used to derive initials when `variant="text"` and `initials` is unset. */
  name?: string;
  /** Override the auto-derived initials (max 2 characters used by Figma; the 16 face shows the first one). */
  initials?: string;
  /** Named persona from the built-in persona set. When set, auto-populates src, name, initials, alt
   *  and the Figma persona colours (disc, initials, icon, verified badge). Explicit props override. */
  persona?: PersonaId;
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
}

const props = withDefaults(defineProps<AvatarProps>(), {
  variant: 'image',
  size: 40,
});
const { ariaLabel } = useAriaLabel();

defineSlots<{
  /** Custom icon SVG for `variant="icon"` (defaults to a person silhouette), or the mark drawn on the disc for `variant="mark"`. */
  icon?(): unknown;
}>();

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

const personaData = computed(() => (props.persona ? avatarPersonas[props.persona] : undefined));
const resolvedSrc = computed(() =>
  props.src && props.src.length > 0
    ? props.src
    : props.persona
      ? getPersonaAsset(props.persona, props.variant)
      : undefined,
);
const resolvedName = computed(() => props.name ?? personaData.value?.name);
const resolvedInitials = computed(() => props.initials ?? personaData.value?.initials);
const resolvedAlt = computed(() => props.alt ?? resolvedName.value);

// Two letters cannot be read on the 16 face: it shows the first one.
const initialsText = computed(() => {
  const both = deriveInitials(resolvedName.value, resolvedInitials.value);
  return props.size === 16 ? both.slice(0, 1) : both;
});
const fallbackAlt  = computed(() => resolvedAlt.value ?? ariaLabel.value ?? '');
// `showOnlineStatus` is the old name of `presence="online"`: one dot for both.
const dot = computed<AvatarPresence | undefined>(() => props.presence ?? (props.showOnlineStatus ? 'online' : undefined));
// Append the status words for the built-in badges so online/verified state
// is announced, not just visible. aria-hidden on the badges themselves
// means this is the only place it's exposed.
const accessibleName = computed(() => {
  const status = [
    dot.value ? STATUS_LABEL[dot.value]!.toLowerCase() : undefined,
    props.showVerifiedBadge ? 'verified' : undefined,
  ].filter(Boolean) as string[];
  return ariaLabel.value ?? ([resolvedName.value ?? resolvedAlt.value, ...status].filter(Boolean).join(', ') || undefined);
});
// Any name (aria-label, name, alt or a status alone) makes the avatar an image:
// `aria-label` is not allowed on a role-less span.
const role = computed(() => (accessibleName.value ? 'img' : undefined));

const rootClass = computed(() => clsx(styles.root));

// Persona palette → CSS variables read by Avatar.module.css. Vue merges this with a
// consumer `style` attr (fallthrough), and the consumer's declarations win.
const rootStyle = computed(() => {
  const p = personaData.value;
  if (!p) return undefined;
  return {
    '--avatar-bg': p.bgColor,
    '--avatar-fg': p.textColor,
    '--avatar-icon': p.iconColor,
  };
});

const badgeColor = computed(() => props.verifiedBadgeColor ?? personaData.value?.verifiedBadgeColor);
const checkColor = computed(
  () => props.verifiedBadgeCheckColor ?? personaData.value?.verifiedCheckColor ?? 'var(--orvain-color-brand-content-on-solid)',
);

const needsDisc = computed(() =>
  props.variant === 'imageWithBg' ||
  props.variant === 'memoji' ||
  props.variant === 'illustration' ||
  props.variant === 'text' ||
  props.variant === 'icon' ||
  props.variant === 'soft' ||
  props.variant === 'mark',
);
const needsImage = computed(() =>
  props.variant === 'image' ||
  props.variant === 'imageWithBg' ||
  props.variant === 'memoji' ||
  props.variant === 'illustration' ||
  props.variant === 'soft',
);
</script>

<template>
  <span
    :class="rootClass"
    :style="rootStyle"
    :data-variant="variant"
    :data-size="size"
    :data-tone="tone"
    :data-fill="fill || undefined"
    :role="role"
    :aria-label="role ? accessibleName : undefined"
  >
    <span v-if="needsDisc" :class="styles.disc" aria-hidden="true">
      <img
        v-if="needsImage && resolvedSrc"
        :class="styles.image"
        :src="resolvedSrc"
        :alt="fallbackAlt"
        :draggable="false"
      />
      <!-- Drawn by CSS from data-initials: the disc is a picture, so its letters are not page text. -->
      <span v-if="(variant === 'text' || (variant === 'soft' && !resolvedSrc)) && initialsText" :class="styles.text" :data-initials="initialsText"></span>
      <span v-if="variant === 'mark' && $slots.icon" :class="styles.icon"><slot name="icon" /></span>
      <span v-if="variant === 'icon'" :class="styles.icon">
        <slot name="icon">
          <!-- Figma "Icon Style": head Ø40% at (30%, 20%) with 90% opacity,
               body ellipse 80% × 60% from 67.5% down (clipped by the disc). -->
          <svg
            :class="styles.silhouette"
            viewBox="0 0 100 100"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            focusable="false"
          >
            <circle cx="50" cy="40" r="20" fill="currentColor" opacity="0.9" />
            <ellipse cx="50" cy="97.5" rx="40" ry="30" fill="currentColor" />
          </svg>
        </slot>
      </span>
    </span>

    <span v-else-if="variant === 'image'" :class="styles.imageOnly" aria-hidden="true">
      <img
        v-if="resolvedSrc"
        :class="styles.image"
        :src="resolvedSrc"
        :alt="fallbackAlt"
        :draggable="false"
      />
    </span>

    <span
      v-if="showVerifiedBadge"
      :class="styles.statusTop"
      aria-hidden="true"
    >
      <AvatarStatusBadge type="badge" :accent-color="badgeColor">
        <!-- Figma "Icons/check" in the 32px badge frame, 0.8 stroke; swapped in so
             the check colour can follow the persona. -->
        <template #swapIcon>
          <path
            d="M12.5 16.6 L15.125 19 L19.5 13"
            :stroke="checkColor"
            stroke-width="0.8"
            vector-effect="non-scaling-stroke"
            stroke-linecap="round"
            stroke-linejoin="round"
            fill="none"
          />
        </template>
      </AvatarStatusBadge>
    </span>
    <span v-if="dot" :class="styles.presence" :data-presence="dot" aria-hidden="true"></span>
  </span>
</template>
