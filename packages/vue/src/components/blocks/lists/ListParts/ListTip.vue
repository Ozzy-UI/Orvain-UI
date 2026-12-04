<script setup lang="ts">
import TooltipTrigger from '../../../Tooltip/TooltipTrigger.vue';
import styles from '@orvain/styles/components/blocks/lists/ListParts/ListParts.module.css';
import { KbdKey } from '../../../KbdKey';

/**
 * A dark tooltip (the library Tooltip, as a pill) on hover and keyboard focus: shown after a short
 * delay on hover and at once on keyboard focus, dismissed by Escape and kept inside the window
 * (it flips and shifts). Wraps one control or text. Internal to the list blocks.
 */
const props = defineProps<{ label: string; shortcut?: string }>();
defineSlots<{ default(): unknown }>();
</script>

<template>
  <TooltipTrigger :content="props.label" theme="dark" pill side="top" align="center" :open-delay="450" share-escape :wrapper-class="styles.tipAnchor">
    <slot />
    <template v-if="props.shortcut" #shortcut><KbdKey size="2xs" surface="ink" :label="props.shortcut" /></template>
  </TooltipTrigger>
</template>
