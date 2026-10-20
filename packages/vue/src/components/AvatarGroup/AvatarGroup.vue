<script setup lang="ts">
import { computed, type CSSProperties, type VNode } from 'vue';
import { clsx } from 'clsx';
import Avatar, { type AvatarProps } from '../Avatar/Avatar.vue';
import styles from '@orvain/styles/components/AvatarGroup/AvatarGroup.module.css';
import { useAriaLabel } from '../../internal/useAriaLabel';

/**
 * Figma "Size" property of Avatar Group [1.0] — the avatar diameter in px.
 * The counter is `size + 4` (2px ring each side).
 */
export type AvatarGroupSize = 24 | 32 | 40 | 48 | 56 | 64 | 72 | 80 | 100;

/**
 * Per-avatar config when consumers pass `avatars` as data.
 */
export type AvatarGroupItem = AvatarProps;

export interface AvatarGroupProps {
  /** Avatar configs to render. Use this OR the default slot — not both. */
  avatars?: ReadonlyArray<AvatarGroupItem>;
  /**
   * Figma "Size" (avatar diameter in px). Drives the avatars, overlap and
   * counter together. Omit to keep the responsive default, which follows
   * the Avatar's viewport breakpoints (32 → 100).
   */
  size?: AvatarGroupSize;
  /** Maximum avatars displayed before collapsing into the +N counter. */
  max?: number;
  /** Whether to render the trailing +N counter when overflow is detected. */
  showMore?: boolean;
  /** Total avatar count used to compute `+N`. Defaults to inferred. */
  total?: number;
  /** Override the auto-derived counter label (e.g. "+9", "+99+"). */
  moreLabel?: string;
  /** Overrides merged into every rendered `<Avatar>` (data-driven mode only). */
  avatarProps?: Partial<AvatarProps> & { style?: CSSProperties };
}

const props = withDefaults(defineProps<AvatarGroupProps>(), {
  max: 4,
  showMore: true,
});
const { ariaLabel } = useAriaLabel();

const slots = defineSlots<{
  /** `<Avatar>` instances; mirrors React `children`. Use this OR `avatars`. */
  default?(): VNode[];
}>();

const slotChildren = computed<VNode[]>(() => {
  const nodes = slots.default?.() ?? [];
  // Filter empty/comment nodes; keep real elements/components.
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
const visibleCount = computed(() => Math.min(itemCount.value, Math.max(0, props.max)));
const effectiveTotal = computed(() => props.total ?? itemCount.value);
const remaining = computed(() => Math.max(0, effectiveTotal.value - visibleCount.value));
const renderCounter = computed(() => props.showMore && remaining.value > 0);
const counterText = computed(() => props.moreLabel ?? `+${remaining.value}`);

const visibleAvatars = computed(() =>
  dataDriven.value ? (props.avatars ?? []).slice(0, visibleCount.value) : [],
);
const visibleSlotChildren = computed(() =>
  dataDriven.value ? [] : slotChildren.value.slice(0, visibleCount.value),
);

const rootClass = computed(() => clsx(styles.root));

function itemZ(i: number): number {
  return i + 1;
}
</script>

<template>
  <span
    :class="rootClass"
    role="group"
    :aria-label="ariaLabel ?? `${effectiveTotal} people`"
    :data-size="size"
  >
    <span
      v-for="(item, i) in visibleAvatars"
      :key="'a-' + i"
      :class="styles.item"
      :style="{ zIndex: itemZ(i) }"
    >
      <Avatar v-bind="{ ...item, ...(size !== undefined ? { size } : {}), ...avatarProps }" />
    </span>
    <span
      v-for="(child, i) in visibleSlotChildren"
      :key="'c-' + i"
      :class="styles.item"
      :style="{ zIndex: itemZ(i) }"
    >
      <component :is="child" />
    </span>
    <span
      v-if="renderCounter"
      :class="styles.counter"
      data-name="More"
      role="img"
      :aria-label="`${remaining} more`"
      :style="{ zIndex: visibleCount + 1 }"
    >
      <span :class="styles.counterLabel" aria-hidden="true">{{ counterText }}</span>
    </span>
  </span>
</template>
