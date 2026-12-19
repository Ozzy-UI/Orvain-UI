<script setup lang="ts">
import { computed, getCurrentInstance } from 'vue';
import { enDataMetricParts } from '@orvain/utils';
import ChartState from '../Chart/ChartState.vue';
import FlatButton from '../FlatButton/FlatButton.vue';
import { useMessages } from '../../internal/useMessages';
import type { MetricStateProps } from './types';

import styles from '@orvain/styles/components/MetricParts/MetricParts.module.css';

const props = withDefaults(defineProps<MetricStateProps>(), { family: 'line' });
const emit = defineEmits<{ (e: 'action'): void }>();
const t = useMessages(enDataMetricParts);
const inst = getCurrentInstance();
// The action shows only when the parent listens (read on every render).
const hasAction = () => !!inst?.vnode.props?.onAction;
const actionText = computed(() => props.actionLabel ?? (props.state === 'error' ? t('data.metricParts.retry') : ''));
const box = computed(() => (props.height == null ? undefined : { '--metric-body-height': `${props.height}px` }));
const stateVars = { '--chart-state-h': 'var(--metric-body-height, var(--orvain-metrics-layout-state-height))' };
</script>

<template>
  <div :class="styles.body" :style="box">
    <ChartState
      :state="state"
      :family="family"
      :name="label"
      :style="stateVars"
      :empty-title="state === 'empty' ? title : undefined"
      :empty-text="state === 'empty' ? description : undefined"
      :error-title="state === 'error' ? title : undefined"
      :error-text="state === 'error' ? description : undefined"
      @retry="emit('action')"
    >
      <template v-if="state !== 'loading' && hasAction() && actionText" #actions>
        <FlatButton variant="secondary" intent="neutral" size="3xs" pill :left-icon="false" :right-icon="false" :label="actionText" @click="emit('action')" />
      </template>
    </ChartState>
  </div>
</template>
