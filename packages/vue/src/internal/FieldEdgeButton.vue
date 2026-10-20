<script setup lang="ts">
import { ref } from 'vue';
import { clsx } from 'clsx';
import styles from '@orvain/styles/internal/FieldEdgeButton.module.css';

/** Icon-only button inside a field box; see FieldEdgeButton.module.css for
 *  the geometry each variant takes from the field. */
withDefaults(
  defineProps<{
    /** `segment`: the button owns a divided segment of the field and its
     *  states fill it. `inline`: the button sits in the field's content and
     *  its states stay on its own chip. */
    variant: 'segment' | 'inline';
    /** Which edge of the field a segment sits on. */
    edge?: 'start' | 'end';
  }>(),
  { edge: 'end' },
);

const el = ref<HTMLButtonElement | null>(null);
defineExpose({ el, focus: (options?: Parameters<HTMLElement['focus']>[0]) => el.value?.focus(options) });
</script>

<template>
  <button ref="el" type="button" :class="clsx(styles.button, styles[variant], edge === 'start' && styles.start)">
    <slot />
  </button>
</template>
