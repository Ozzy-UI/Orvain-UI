<script setup lang="ts">
import { iconFlag02, iconTarget02 } from '@orvain/icons';
import styles from '@orvain/styles/components/blocks/progress/ProgressRanges/ProgressRanges.module.css';
import Badge from '../../../Badge/Badge.vue';
import ProgressGlyph from './ProgressGlyph.vue';

/** A status Badge: a flag when over the target, the target mark otherwise. Internal to the usage blocks. */
defineProps<{ over: boolean }>();
defineSlots<{ default?: () => unknown }>();
</script>

<template>
  <Badge v-if="over" intent="warning" appearance="soft" pill size="xs" type="leftIcon">
    <template #leadingIcon><ProgressGlyph :glyph="iconFlag02" :size="14" /></template>
    <slot />
  </Badge>
  <Badge v-else intent="neutral" appearance="plain" size="xs" type="leftIcon" :class="styles.quiet">
    <template #leadingIcon><ProgressGlyph :glyph="iconTarget02" :size="14" /></template>
    <slot />
  </Badge>
</template>
