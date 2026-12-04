<script setup lang="ts">
import SpinnerInline from '../../../Spinner/SpinnerInline.vue';
import styles from '@orvain/styles/components/blocks/overlay/StatusModalBlock/StatusModalBlock.module.css';

/** A button's label, and the busy label swapped in place so nothing shifts. Internal to the status modal blocks. */
defineProps<{ idle: string; busy: string; fill?: boolean }>();
</script>

<template>
  <span v-if="fill" :class="styles.fill" aria-hidden="true" />
  <span :class="styles.lbl">
    <span :class="styles.idle">{{ idle }}</span>
    <span :class="styles.busy">
      <SpinnerInline type="ring" :size="14" aria-hidden="true" />
      {{ busy }}
    </span>
  </span>
</template>
