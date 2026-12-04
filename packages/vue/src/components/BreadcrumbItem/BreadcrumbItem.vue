<script lang="ts">
import type { Component } from 'vue';
import type { IconSource } from '@orvain/icons';
import type { IconProps } from '../Icon/Icon.vue';
import type { TooltipProps } from '../Tooltip';

/** `v1` / `v2` are the Figma items; `trail` is the look of Breadcrumbs (32px, the blocks' look). */
export type BreadcrumbItemVariant = 'v1' | 'v2' | 'trail';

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
  /** `trail`: draw the link with your own component (a router link) instead of `<a>`. */
  linkAs?: Component;
  type?: 'button' | 'submit' | 'reset';
  /** Overrides forwarded to the inner `<Icon>`. */
  iconProps?: Partial<IconProps>;
  /** `v1`: overrides forwarded to the icon-only crumb's `<Tooltip>`. */
  tooltipProps?: Partial<TooltipProps>;
  /** `trail`: `capsule` is the glide look (radius 16, padding 0/12). */
  shape?: 'default' | 'capsule';
  /** `trail`: the home crumb keeps its lead and hides its label while the trail is narrow. */
  compact?: boolean;
  /** `trail`: show the full name in a delayed tooltip when the label is cut short. Default `true`. */
  truncationTooltip?: boolean;
  /** `trail`: attributes for the label element. */
  labelProps?: Record<string, unknown>;
}
</script>

<script setup lang="ts">
import { computed } from 'vue';
import BreadcrumbItemV1 from './variants/BreadcrumbItemV1.vue';
import BreadcrumbItemV2 from './variants/BreadcrumbItemV2.vue';
import BreadcrumbItemTrail from './variants/BreadcrumbItemTrail.vue';

// Absent booleans stay `undefined` so each variant applies its own default.
const props = withDefaults(defineProps<BreadcrumbItemProps>(), {
  variant: 'v1',
  text: undefined,
  icon: undefined,
  rightChevron: undefined,
  fill: undefined,
  active: undefined,
  compact: undefined,
  truncationTooltip: undefined,
});

defineSlots<{
  /** Item content; overrides `label`. */
  default?(): unknown;
  /** `trail`: what leads the crumb (an avatar, a file icon, a symbol). */
  lead?(): unknown;
}>();

const VARIANTS = { v1: BreadcrumbItemV1, v2: BreadcrumbItemV2, trail: BreadcrumbItemTrail } as const;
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
    <template v-if="$slots.lead" #lead><slot name="lead" /></template>
    <!-- The Figma variants always get the default slot (as before); trail only when given. -->
    <template v-if="variant !== 'trail' || $slots.default" #default><slot /></template>
  </component>
</template>
