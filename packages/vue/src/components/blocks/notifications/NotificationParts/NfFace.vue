<script setup lang="ts">
import Avatar from '../../../Avatar/Avatar.vue';
import styles from '@orvain/styles/components/blocks/notifications/NotificationParts/NotificationParts.module.css';

/** A memoji face: the base Avatar at 36 (`md`, a row) or 24 (`sm`, a list of people). Internal to the notifications blocks. */
const props = withDefaults(defineProps<{ src: string; size?: 'md' | 'sm' }>(), { size: 'md' });
</script>

<template>
  <Avatar :class="styles.av" variant="memoji" :src="props.src" :size="props.size === 'sm' ? 24 : 36" aria-hidden="true" />
</template>
