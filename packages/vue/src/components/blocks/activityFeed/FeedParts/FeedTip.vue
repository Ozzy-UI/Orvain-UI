<script setup lang="ts">
import TooltipTrigger from '../../../Tooltip/TooltipTrigger.vue';
import { KbdKey } from '../../../KbdKey';
import styles from '@orvain/styles/components/blocks/activityFeed/FeedParts/FeedPieces.module.css';

/**
 * The dark pill tooltip of the feed parts: the library Tooltip after a short delay on hover, at once on keyboard focus,
 * dismissed by Escape. The same as the list blocks' ListTip, but it shares no sheet with them (the feed row is drawn
 * before the list blocks' sheets, so it cannot depend on ListParts.css). Internal to the activity feed and notification blocks.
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
