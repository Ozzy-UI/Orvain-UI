<script setup lang="ts">
import { ref } from 'vue';
import { clsx } from 'clsx';
import { styles } from './shell';
import BrandTile from './BrandTile.vue';

/** The card header: a tile (the brand mark by default), the title and one line. */
const props = withDefaults(
  defineProps<{
    title: string;
    center?: boolean;
    /** No tile at all. */
    noTile?: boolean;
  }>(),
  { center: false, noTile: false },
);
defineSlots<{
  /** The line under the title. */
  sub?(): unknown;
  /** A custom tile (the channel square); the brand tile when omitted. */
  tile?(): unknown;
}>();
const h = ref<HTMLHeadingElement | null>(null);
defineExpose({ focus: () => h.value?.focus({ preventScroll: true }) });
</script>

<template>
  <div :class="clsx(styles.ah, props.center && styles.ahC)">
    <template v-if="!props.noTile"><slot name="tile"><BrandTile /></slot></template>
    <div :class="styles.tt">
      <h4 ref="h" tabindex="-1">{{ props.title }}</h4>
      <p v-if="$slots.sub"><slot name="sub" /></p>
    </div>
  </div>
</template>
