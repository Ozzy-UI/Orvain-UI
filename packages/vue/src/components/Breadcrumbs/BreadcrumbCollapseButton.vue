<script setup lang="ts">
import { computed } from 'vue';
import { iconMoreHorizontalRounded } from '@orvain/icons';
import { FlatButton } from '../FlatButton';
import IconBase from '../Icon/IconBase.vue';

/**
 * The "…" button of a collapsed trail: one quiet pill FlatButton, with the number of
 * hidden crumbs after the dots when `count` is given. Breadcrumbs draws it for
 * `collapse`; blocks that fold their own trail use it too (bind a menu's trigger
 * attributes on it). Give it an `aria-label`: it has no visible words.
 */
defineOptions({ name: 'BreadcrumbCollapseButton', inheritAttrs: false });

export interface BreadcrumbCollapseButtonProps {
  /** How many crumbs it holds: shown after the dots. Leave out for a bare "…". */
  count?: number;
  /** The accessible name (required: the button has no visible words). */
  // eslint-disable-next-line vue/prop-name-casing -- the same name as the React prop and the DOM attribute
  'aria-label': string;
}

const props = defineProps<BreadcrumbCollapseButtonProps>();
// Vue stores a hyphenated prop under its camelCase key.
const name = computed(() => (props as unknown as { ariaLabel: string }).ariaLabel);
</script>

<template>
  <FlatButton v-bind="$attrs" :aria-label="name" variant="quiet" size="xs" pill :right-icon="false" :icon-only="count == null">
    <template v-if="count != null" #swapLeftIcon>
      <IconBase :icon="iconMoreHorizontalRounded" :size="16" :stroke-width="1.6" />
    </template>
    <template v-else #swapSoloIcon>
      <IconBase :icon="iconMoreHorizontalRounded" :size="16" :stroke-width="1.6" />
    </template>
    <template v-if="count != null" #trailing>{{ count }}</template>
  </FlatButton>
</template>
