<script setup lang="ts">
import type { DefaultChoice } from '@orvain/utils';
import MarkTile from './MarkTile.vue';
import RadioAvatar from './RadioAvatar.vue';

/** The picture or mark of a choice. */
defineProps<{ choice: DefaultChoice; size?: 22 | 32 | 52 | undefined }>();
</script>

<template>
  <MarkTile v-if="choice.mark" :mark="choice.mark" :size="size" />
  <RadioAvatar v-else :src="choice.src" :initials="choice.initials" :size="size === 22 ? 24 : 40" />
</template>
