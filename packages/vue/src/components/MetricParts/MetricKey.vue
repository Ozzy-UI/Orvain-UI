<script setup lang="ts">
import KeyValueList from '../KeyValueList/KeyValueList.vue';
import type { MetricKeyProps } from './types';
import styles from '@orvain/styles/components/MetricParts/MetricParts.module.css';

defineProps<MetricKeyProps>();
defineSlots<{
  /** The key figure (a `MetricValue`). */
  value?(): unknown;
  /** What it compares with (a `MetricComparison`), under the value. */
  comparison?(): unknown;
}>();
</script>

<template>
  <div :class="styles.key">
    <div :class="styles.keyMain">
      <slot name="value" />
      <slot name="comparison" />
    </div>
    <KeyValueList v-if="facts && facts.length > 0" :class="styles.keyFacts" layout="inline" size="sm" :items="facts" />
  </div>
</template>
