<script setup lang="ts">
import NarrowDash from '../NarrowDash/NarrowDash.vue';
import type { MetricMetaProps } from './types';
import styles from '@orvain/styles/components/MetricParts/MetricParts.module.css';

defineProps<MetricMetaProps>();
</script>

<template>
  <div :class="styles.metaWrap">
    <ul :class="styles.meta">
      <li v-for="it in items" :key="it.label">
        <span :class="styles.metaLabel"><NarrowDash :text="it.label" /></span><template v-if="it.value != null">{{ ' ' }}<span :class="styles.metaValue"><NarrowDash :text="it.value" /></span></template>
      </li>
    </ul>
  </div>
</template>
