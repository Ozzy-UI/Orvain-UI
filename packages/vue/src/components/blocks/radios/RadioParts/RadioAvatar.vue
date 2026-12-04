<script setup lang="ts">
import Avatar from '../../../Avatar/Avatar.vue';
import { rs } from './styles';

/** A round picture, or the person's initials when there is none: an Avatar (40, or 24 in a sentence chip). Decorative. */
withDefaults(defineProps<{ src?: string | undefined; initials?: string | undefined; size?: 24 | 40 | undefined }>(), { src: undefined, initials: undefined, size: 40 });
</script>

<template>
  <Avatar :variant="src ? 'image' : 'text'" :size="size" :src="src" :initials="initials" alt="" :class="rs.av" aria-hidden="true" />
</template>
