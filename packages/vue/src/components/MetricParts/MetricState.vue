<script setup lang="ts">
import { getCurrentInstance } from 'vue';
import { iconAlert } from '@orvain/icons';
import { enDataMetricParts } from '@orvain/utils';
import FlatButton from '../FlatButton/FlatButton.vue';
import IconBase from '../Icon/IconBase.vue';
import Skeleton from '../Skeleton/Skeleton.vue';
import { useMessages } from '../../internal/useMessages';
import type { MetricStateProps } from './types';

import VisuallyHidden from '../VisuallyHidden/VisuallyHidden.vue';
import styles from '@orvain/styles/components/MetricParts/MetricParts.module.css';

withDefaults(defineProps<MetricStateProps>(), { height: 200 });
const emit = defineEmits<{ (e: 'action'): void }>();
const t = useMessages(enDataMetricParts);
const inst = getCurrentInstance();
// The action shows only when the parent listens (read on every render).
const hasAction = () => !!inst?.vnode.props?.onAction;
</script>

<template>
  <div v-if="state === 'loading'" :class="[styles.body, styles.skeletonTone]" :style="{ '--metric-body-height': `${height}px` }" role="status">
    <VisuallyHidden>{{ t('data.metricParts.loading', { title: label }) }}</VisuallyHidden>
    <div style="display: flex; flex-direction: column; gap: 8px" aria-hidden="true">
      <Skeleton shape="rect" :class="styles.skeleton" :width="152" :height="40" radius="calc(var(--orvain-border-radius-sm) * 1px)" />
      <div style="display: flex; gap: 8px">
        <Skeleton shape="text" :width="64" :height="20" radius="999px" />
        <Skeleton shape="text" :width="110" :height="10" :radius="5" />
      </div>
    </div>
    <Skeleton shape="rect" :class="styles.skeleton" :height="72" :radius="8" />
  </div>
  <div v-else :class="styles.body" :style="{ '--metric-body-height': `${height}px` }" :role="state === 'error' ? 'alert' : undefined">
    <div :class="styles.stateBody">
      <svg :class="styles.stateTicks" viewBox="0 0 300 28" preserveAspectRatio="none" aria-hidden="true">
        <rect v-for="k in 75" :key="k" :x="(k - 1) * 4" y="24" width="1.5" height="4" rx=".75" fill="var(--orvain-chart-canvas-texture-faint)" />
        <line x1="0" x2="300" y1="12" y2="12" stroke="var(--orvain-chart-canvas-texture-strong)" stroke-dasharray="1 3" stroke-linecap="round" vector-effect="non-scaling-stroke" />
      </svg>
      <span v-if="state === 'error'" :class="styles.stateIcon" aria-hidden="true"><IconBase :icon="iconAlert" :size="14" /></span>
      <p v-if="title" :class="styles.stateTitle">{{ title }}</p>
      <p v-if="description" :class="styles.stateText">{{ description }}</p>
      <FlatButton
        v-if="hasAction()"
        :class="styles.stateAction"
        variant="soft"
        intent="neutral"
        size="3xs"
        pill
        :left-icon="false"
        :right-icon="false"
        :label="actionLabel ?? (state === 'error' ? t('data.metricParts.retry') : '')"
        @click="emit('action')"
      />
    </div>
  </div>
</template>
