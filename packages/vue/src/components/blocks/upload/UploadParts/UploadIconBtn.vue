<script setup lang="ts">
import { clsx } from 'clsx';
import type { IconDefinition } from '@orvain/icons';
import IconButton from '../../../IconButton/IconButton.vue';
import ListTip from '../../lists/ListParts/ListTip.vue';
import styles from '@orvain/styles/components/blocks/upload/UploadParts/UploadParts.module.css';

/** A round, muted icon button with a delayed tooltip. Internal. `md` 32px, `sm` 28px, `xs` 24px. */
const props = withDefaults(defineProps<{ icon: IconDefinition; label: string; tip?: string | false; size?: 'md' | 'sm' | 'xs'; danger?: boolean; primary?: boolean }>(), { tip: undefined, size: 'md', danger: false, primary: false });
const emit = defineEmits<{ click: [event: MouseEvent] }>();
defineOptions({ inheritAttrs: false });
</script>

<template>
  <template v-if="props.tip === false">
    <IconButton v-bind="$attrs" :size="props.size === 'xs' ? 24 : props.size === 'sm' ? 28 : 32" shape="round" :icon="props.icon" :aria-label="props.label" :data-primary="props.primary ? '' : undefined" :class="clsx(styles.ibx, props.danger && styles.ibDanger)" @click="emit('click', $event)" />
  </template>
  <ListTip v-else :label="props.tip ?? props.label">
    <IconButton v-bind="$attrs" :size="props.size === 'xs' ? 24 : props.size === 'sm' ? 28 : 32" shape="round" :icon="props.icon" :aria-label="props.label" :data-primary="props.primary ? '' : undefined" :class="clsx(styles.ibx, props.danger && styles.ibDanger)" @click="emit('click', $event)" />
  </ListTip>
</template>
