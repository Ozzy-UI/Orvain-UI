<script setup lang="ts">
import { computed, type VNode } from 'vue';
import { clsx } from 'clsx';
import Avatar, { type AvatarProps } from '../Avatar/Avatar.vue';
import { avatarPersonas } from '../Avatar/personas';
import styles from '@orvain/styles/components/CompactAvatarGroup/CompactAvatarGroup.module.css';
import { useAriaLabel } from '../../internal/useAriaLabel';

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

export interface CompactAvatarGroupProps {
  appearance?: CompactAvatarGroupAppearance;
  /** Figma "Size" (avatar diameter in px). Figma default: 40. */
  size?: CompactAvatarGroupSize;
  /** Avatar configs to render. Use this OR the default slot — not both. */
  avatars?: ReadonlyArray<CompactAvatarGroupItem>;
  /** Maximum avatars displayed before collapsing the rest into the "+N" label. Figma: 3. */
  max?: number;
  /** Total avatar count used to compute "+N". Defaults to inferred. */
  total?: number;
  /** Override the auto-derived counter label (e.g. "+9", "+99+"). */
  moreLabel?: string;
  /** Overrides forwarded to each data-driven `<Avatar>`.
   *  @example <CompactAvatarGroup :avatar-props="{ variant: 'image' }" /> */
  avatarProps?: Partial<AvatarProps>;
}

const props = withDefaults(defineProps<CompactAvatarGroupProps>(), {
  appearance: 'solid',
  size: 40,
  max: 3,
});
const { ariaLabel } = useAriaLabel();

const slots = defineSlots<{
  /** `<Avatar>` instances; mirrors React `children`. Use this OR `avatars`. */
  default?(): VNode[];
}>();

const APPEARANCE_CLASS: Record<CompactAvatarGroupAppearance, string> = {
  solid:   styles.appearance_solid!,
  outline: styles.appearance_outline!,
};

const slotChildren = computed<VNode[]>(() => {
  const nodes = slots.default?.() ?? [];
  return nodes.filter((n) => {
    if (n == null) return false;
    if (typeof n.type === 'symbol') return false; // Comment / Fragment placeholder
    return true;
  });
});

const dataDriven = computed(() => !!props.avatars && props.avatars.length > 0);
const itemCount  = computed(() =>
  dataDriven.value ? (props.avatars?.length ?? 0) : slotChildren.value.length,
);
const visibleCount = computed(() =>
  Math.min(itemCount.value, Math.max(0, props.max)),
);
const effectiveTotal = computed(() => props.total ?? itemCount.value);
const remaining = computed(() =>
  Math.max(0, effectiveTotal.value - visibleCount.value),
);
const renderCounter = computed(
  () => remaining.value > 0 || props.moreLabel != null,
);
const counterText = computed(() => props.moreLabel ?? `+${remaining.value}`);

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

const visibleAvatars = computed<AvatarProps[]>(() => {
  if (!dataDriven.value) return [];
  return (props.avatars ?? []).slice(0, visibleCount.value).map(({ accentColor, ...item }) => {
    const merged: AvatarProps = { ...item, size: props.size, ...props.avatarProps };
    const badgeColor = resolveBadgeColor(merged, accentColor);
    return badgeColor !== undefined ? { ...merged, verifiedBadgeColor: badgeColor } : merged;
  });
});
const visibleSlotChildren = computed(() =>
  dataDriven.value ? [] : slotChildren.value.slice(0, visibleCount.value),
);

// With nothing visible (max = 0) the group is just the total, not "0 people and N more".
const defaultAriaLabel = computed(() =>
  visibleCount.value === 0
    ? `${remaining.value} ${remaining.value === 1 ? 'person' : 'people'}`
    : `${visibleCount.value} ${visibleCount.value === 1 ? 'person' : 'people'}` +
      (remaining.value > 0 ? ` and ${remaining.value} more` : ''),
);

const rootClass = computed(() =>
  clsx(
    styles.root,
    APPEARANCE_CLASS[props.appearance],
    !renderCounter.value && styles.noCounter,
    visibleCount.value === 0 && styles.noAvatars,
  ),
);

// First avatar on top (z-index n…1), kept on purpose: Figma's last-on-top
// order clips each verified badge under the next avatar.
function itemZ(i: number): number {
  return visibleCount.value - i;
}
</script>

<template>
  <span
    :class="rootClass"
    :data-appearance="appearance"
    :data-size="size"
    role="group"
    :aria-label="ariaLabel ?? defaultAriaLabel"
  >
    <span v-if="visibleCount > 0" :class="styles.avatars" data-name="Avatars">
      <span
        v-for="(item, i) in visibleAvatars"
        :key="'a-' + i"
        :class="styles.item"
        :style="{ zIndex: itemZ(i) }"
      >
        <Avatar v-bind="item" />
      </span>
      <span
        v-for="(child, i) in visibleSlotChildren"
        :key="'c-' + i"
        :class="styles.item"
        :style="{ zIndex: itemZ(i) }"
      >
        <component :is="child" />
      </span>
    </span>
    <p
      v-if="renderCounter"
      :class="styles.label"
      role="img"
      :aria-label="`${remaining} more`"
    >
      {{ counterText }}
    </p>
  </span>
</template>
