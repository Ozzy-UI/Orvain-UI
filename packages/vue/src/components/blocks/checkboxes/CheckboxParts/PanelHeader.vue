<script setup lang="ts">
import type { IconSource } from '@orvain/icons';
import IconSquare from './IconSquare.vue';
import { styles } from './styles';

/** Icon square, title and line; the `end` slot is anything pinned to the right. */
defineSlots<{ end?(): unknown; description?(): unknown }>();
withDefaults(defineProps<{ icon?: IconSource | undefined; tone?: 'ink' | 'blue' | 'violet' | 'green' | 'orange'; title: string; description?: string | undefined; headingId?: string | undefined; card?: boolean }>(), { icon: undefined, tone: 'ink', description: undefined, headingId: undefined });
</script>

<template>
  <header :class="card ? styles.cardHd : styles.hd">
    <IconSquare v-if="icon" :icon="icon" :tone="tone" />
    <div :class="card ? styles.cardHdTx : styles.hdTx">
      <h4 :id="headingId">{{ title }}</h4>
      <p v-if="description || $slots.description"><slot name="description">{{ description }}</slot></p>
    </div>
    <slot name="end" />
  </header>
</template>
