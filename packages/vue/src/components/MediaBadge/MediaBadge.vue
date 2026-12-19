<script setup lang="ts">
/**
 * MediaBadge — a soft round badge on the glass recipe, for what sits on top of
 * a picture or a film: a chapter chip, a photo name, an upload percent, a
 * caption line. A DS Badge underneath; the one glass look comes from MediaKit.
 */
import { useSlots } from 'vue';
import Badge from '../Badge/Badge.vue';
import Text from '../Text/Text.vue';
import styles from '@orvain/styles/components/MediaBadge/MediaBadge.module.css';

export interface MediaBadgeProps {
  /** The stronger glass, for a bright picture. */
  strong?: boolean;
  /** `sm` (default): the small chip. `md`: larger text and padding, for captions. */
  size?: 'sm' | 'md';
}

withDefaults(defineProps<MediaBadgeProps>(), { strong: false, size: 'sm' });
defineSlots<{
  /** The words. */
  default?(): unknown;
  /** In front of the words: a number, an UploadRing, an icon. Never a dot. */
  leading?(): unknown;
}>();
const slots = useSlots();
</script>

<template>
  <Badge appearance="onPhoto" pill :size="size === 'md' ? 'lg' : 'xs'" :type="slots.leading ? 'leftIcon' : 'label'" :class="[styles.glass, strong && styles.glassStrong, styles.root]">
    <template v-if="slots.leading" #leadingIcon><slot name="leading" /></template>
    <Text v-if="size === 'md'" as="span" :size="16" weight="medium" tone="inherit"><slot /></Text>
    <slot v-else />
  </Badge>
</template>
