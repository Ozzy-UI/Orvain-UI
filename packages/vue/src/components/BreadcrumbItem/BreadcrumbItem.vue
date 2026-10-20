<script lang="ts">
import type { IconSource } from '@orvain/icons';
import type { IconProps } from '../Icon/Icon.vue';
import type { TooltipProps } from '../Tooltip';

export type BreadcrumbItemVariant = 'v1' | 'v2';

export interface BreadcrumbItemProps {
  /** Which underlying variant to render. Defaults to `'v1'` (keeps the icon tooltip). */
  variant?: BreadcrumbItemVariant;
  label?: string;
  text?: boolean;
  icon?: boolean;
  iconName?: IconSource;
  iconLabel?: string;
  rightChevron?: boolean;
  fill?: boolean;
  active?: boolean;
  state?: 'default' | 'hover';
  as?: 'button' | 'a' | 'span';
  href?: string;
  type?: 'button' | 'submit' | 'reset';
  /** Overrides forwarded to the inner `<Icon>`. */
  iconProps?: Partial<IconProps>;
  /** `v1`: overrides forwarded to the icon-only crumb's `<Tooltip>`. */
  tooltipProps?: Partial<TooltipProps>;
}
</script>

<script setup lang="ts">
import { computed } from 'vue';
import BreadcrumbItemV1 from './variants/BreadcrumbItemV1.vue';
import BreadcrumbItemV2 from './variants/BreadcrumbItemV2.vue';

// Absent booleans stay `undefined` so each variant applies its own default.
const props = withDefaults(defineProps<BreadcrumbItemProps>(), {
  variant: 'v1',
  text: undefined,
  icon: undefined,
  rightChevron: undefined,
  fill: undefined,
  active: undefined,
});

defineSlots<{
  /** Item content; overrides `label`. */
  default?(): unknown;
}>();

const VARIANTS = { v1: BreadcrumbItemV1, v2: BreadcrumbItemV2 } as const;
const Variant = computed(() => VARIANTS[props.variant]);

const passthrough = computed(() => {
  const { variant: _v, ...rest } = props;
  // Drop keys whose value is `undefined` so child variants apply their own defaults
  // (and `exactOptionalPropertyTypes` consumers don't see explicit-undefined props).
  const entries = Object.entries(rest).filter(([, v]) => v !== undefined);
  return Object.fromEntries(entries);
});
</script>

<template>
  <component :is="Variant" v-bind="passthrough">
    <slot />
  </component>
</template>
