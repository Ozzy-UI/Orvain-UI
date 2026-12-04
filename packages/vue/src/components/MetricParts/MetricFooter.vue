<script setup lang="ts">
import { enDataMetricParts } from '@orvain/utils';
import Link from '../Link/Link.vue';
import { useMessages } from '../../internal/useMessages';
import type { MetricFooterProps } from './types';
import styles from '@orvain/styles/components/MetricParts/MetricParts.module.css';

defineProps<MetricFooterProps>();
const emit = defineEmits<{ (e: 'linkClick', event: MouseEvent): void }>();
const t = useMessages(enDataMetricParts);
</script>

<template>
  <div :class="styles.footer">
    <span>{{ source ? `${source} · ` : '' }}<time :datetime="dateTime">{{ text ?? t('data.metricParts.updated', { time: updated ?? '' }) }}</time></span>
    <template v-if="linkLabel">
      <Link v-if="href" :size="12" trailing-icon="arrow" :href="href" @click="emit('linkClick', $event)">{{ linkLabel }}</Link>
      <Link v-else :size="12" trailing-icon="arrow" @click="emit('linkClick', $event)">{{ linkLabel }}</Link>
    </template>
  </div>
</template>
