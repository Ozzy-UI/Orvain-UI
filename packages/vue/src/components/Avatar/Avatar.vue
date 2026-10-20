<script setup lang="ts">
import { computed, useSlots, type ImgHTMLAttributes } from 'vue';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/Avatar/Avatar.module.css';
import { avatarPersonas, getPersonaAsset, type PersonaId } from './personas';
import AvatarStatusBadge from '../AvatarStatusBadge/AvatarStatusBadge.vue';
import { STATUS_LABEL } from '../AvatarStatusBadge/statusLabels';
import { useAriaLabel } from '../../internal/useAriaLabel';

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
type AvatarImgProps = Omit<ImgHTMLAttributes, 'src' | 'alt'>;

export interface AvatarProps {
  variant?: AvatarVariant;
  /** Figma Size property in px. Default `40`. Sets text size, inner ring and badge frames. */
  size?: AvatarSize;
  /** Dims the avatar (opacity 0.4) and sets `aria-disabled`. Not a Figma state. */
  disabled?: boolean;
  /** Image source for image / imageWithBg / memoji / illustration variants. */
  src?: string;
  /** Alt text for the image — falls back to `name` then `aria-label`. */
  alt?: string;
  /** Full name used to derive initials when `variant="text"` and `initials` is unset. */
  name?: string;
  /** Override the auto-derived initials (max 2 characters used by Figma). */
  initials?: string;
  /** Named persona from the built-in persona set. When set, auto-populates src, name, initials, alt
   *  and the Figma persona colours (disc, initials, icon, verified badge). Explicit props override. */
  persona?: PersonaId;
  /** Forwarded to the underlying `<img>` for image-bearing variants. */
  imgProps?: AvatarImgProps;
  /** Convenience: renders a `<AvatarStatusBadge type="badge">` (verified checkmark) in the
   *  top-right slot. Ignored when the `topStatusIcon` slot is filled. Optional — omit for no badge. */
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
   *  bottom-right slot. Ignored when the `bottomStatusIcon` slot is filled. Optional — omit for no badge. */
  showOnlineStatus?: boolean;
}

const props = withDefaults(defineProps<AvatarProps>(), {
  variant: 'image',
  size: 40,
});
const { ariaLabel } = useAriaLabel();

const slots = useSlots();

/** Spoken name of a badge passed through the `topStatusIcon` / `bottomStatusIcon` slot:
 *  the badge's own `aria-label`, else its type's default label ("Online", "Verified" …). */
function slotStatusName(name: 'topStatusIcon' | 'bottomStatusIcon'): string | undefined {
  const nodes = slots[name]?.() ?? [];
  for (const node of nodes) {
    const p = (node as { props?: Record<string, unknown> | null }).props;
    if (!p) continue;
    const label = (p['aria-label'] ?? p['aria-label'] ?? (typeof p.type === 'string' ? STATUS_LABEL[p.type] : undefined)) as string | undefined;
    if (label) return label.toLowerCase();
  }
  return undefined;
}

defineSlots<{
  /** Custom icon SVG for `variant="icon"` (defaults to a person silhouette). */
  icon?(): unknown;
  /** Status badge rendered at the top-right slot (Figma badge frame for the current size). */
  topStatusIcon?(): unknown;
  /** Status badge rendered at the bottom-right slot (Figma badge frame for the current size). */
  bottomStatusIcon?(): unknown;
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

const initialsText = computed(() => deriveInitials(resolvedName.value, resolvedInitials.value));
const fallbackAlt  = computed(() => resolvedAlt.value ?? ariaLabel.value ?? '');
// Append the status words for the built-in badges so online/verified state
// is announced, not just visible. aria-hidden on the badges themselves
// means this is the only place it's exposed.
const accessibleName = computed(() => {
  // Badges passed as slot elements are named from their own label.
  const status = [
    props.showOnlineStatus ? 'online' : slotStatusName('bottomStatusIcon'),
    props.showVerifiedBadge ? 'verified' : slotStatusName('topStatusIcon'),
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
  () => props.verifiedBadgeCheckColor ?? personaData.value?.verifiedCheckColor ?? '#ffffff',
);

const needsDisc = computed(() =>
  props.variant === 'imageWithBg' ||
  props.variant === 'memoji' ||
  props.variant === 'illustration' ||
  props.variant === 'text' ||
  props.variant === 'icon',
);
const needsImage = computed(() =>
  props.variant === 'image' ||
  props.variant === 'imageWithBg' ||
  props.variant === 'memoji' ||
  props.variant === 'illustration',
);
</script>

<template>
  <span
    :class="rootClass"
    :style="rootStyle"
    :data-variant="variant"
    :data-size="size"
    :role="role"
    :aria-label="role ? accessibleName : undefined"
    :aria-disabled="disabled || undefined"
  >
    <span v-if="needsDisc" :class="styles.disc" aria-hidden="true">
      <img
        v-if="needsImage && resolvedSrc"
        v-bind="imgProps ?? {}"
        :class="styles.image"
        :src="resolvedSrc"
        :alt="fallbackAlt"
        :draggable="imgProps?.draggable ?? false"
      />
      <span v-if="variant === 'text' && initialsText" :class="styles.text">
        {{ initialsText }}
      </span>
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
        v-bind="imgProps ?? {}"
        :class="styles.image"
        :src="resolvedSrc"
        :alt="fallbackAlt"
        :draggable="imgProps?.draggable ?? false"
      />
    </span>

    <span
      v-if="$slots.topStatusIcon || showVerifiedBadge"
      :class="styles.statusTop"
      aria-hidden="true"
    >
      <slot name="topStatusIcon">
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
      </slot>
    </span>
    <span
      v-if="$slots.bottomStatusIcon || showOnlineStatus"
      :class="styles.statusBottom"
      aria-hidden="true"
    >
      <slot name="bottomStatusIcon">
        <AvatarStatusBadge type="online" />
      </slot>
    </span>
  </span>
</template>
