<script setup lang="ts">
import { computed } from 'vue';
import type { IconDefinition, IconName } from '@orvain/icons';
import IconBase from './IconBase.vue';

export interface IconProps {
  /** Icon name (`"chevron-down"`). Renders the icon registered under that name:
   *  register the ones you use with `registerIcons(…)` or every icon with
   *  `import '@orvain/icons/all'` (see the README, "Icons"). */
  name?: IconName;
  /** Icon definition (`import { iconChevronDown } from '@orvain/icons'`): needs
   *  no registration, and only the icons you import are bundled. Wins over
   *  `name` when both are given. */
  icon?: IconDefinition;
  size?: number;
  color?: string;
  strokeWidth?: number;
  title?: string;
}

// `size`, `color` and `strokeWidth` stay unset here: IconBase applies the defaults
// (24, currentColor, the registry stroke width), as in React.
const props = defineProps<IconProps>();

const source = computed(() => props.icon ?? props.name);
</script>

<template>
  <IconBase
    :icon="source"
    :size="size"
    :color="color"
    :stroke-width="strokeWidth"
    :title="title"
  />
</template>
