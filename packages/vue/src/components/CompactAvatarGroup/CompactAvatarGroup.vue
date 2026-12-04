<script setup lang="ts">
import { h, useSlots } from 'vue';
import AvatarGroup, {
  type AvatarGroupAppearance,
  type AvatarGroupItem,
} from '../AvatarGroup/AvatarGroup.vue';
import type { AvatarProps } from '../Avatar/Avatar.vue';

/** @deprecated Use `<AvatarGroup variant="pill" />`. Figma "Size" of the pill: 24 / 32 / 40. */
export type CompactAvatarGroupSize = 24 | 32 | 40;

/** @deprecated Use `AvatarGroupAppearance` with `<AvatarGroup variant="pill" />`. */
export type CompactAvatarGroupAppearance = AvatarGroupAppearance;

/** @deprecated Use `AvatarGroupItem` with `<AvatarGroup variant="pill" />`. */
export type CompactAvatarGroupItem = AvatarGroupItem;

/** @deprecated Use `<AvatarGroup variant="pill" />`. */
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
  /** Overrides forwarded to each data-driven `<Avatar>`. */
  avatarProps?: Partial<AvatarProps>;
  /** Figma's soft drop shadow. `false` keeps the pill flat. Default `true`. */
  shadow?: boolean;
}

const props = withDefaults(defineProps<CompactAvatarGroupProps>(), { shadow: true });

defineSlots<{
  /** `<Avatar>` instances; mirrors React `children`. Use this OR `avatars`. */
  default?(): unknown;
}>();

// Hands the consumer's own slot to AvatarGroup, so it counts the real avatars
// (a <slot /> outlet would reach it as one fragment).
const slots = useSlots();
const Pill = () => h(AvatarGroup, { ...props, variant: 'pill' }, slots);
</script>

<!--
  @deprecated Use <AvatarGroup variant="pill" />: the same pill (Figma "Compact Avatar
  Group [1.0]"). Kept as a thin wrapper so existing imports keep working.
-->
<template>
  <Pill />
</template>
