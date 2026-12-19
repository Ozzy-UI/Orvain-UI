<script setup lang="ts">
import { computed } from 'vue';
import { metricChange } from '@orvain/utils';
import Badge from '../Badge/Badge.vue';
import TrendIcon from '../TrendIcon/TrendIcon.vue';
import VisuallyHidden from '../VisuallyHidden/VisuallyHidden.vue';
import { NarrowSlot } from './NarrowSlot';
import type { MetricComparisonProps } from './types';
import styles from '@orvain/styles/components/MetricParts/MetricParts.module.css';

const props = withDefaults(defineProps<MetricComparisonProps>(), { change: undefined, absolute: undefined });
const slots = defineSlots<{ default?(): unknown }>();
const c = computed(() => (props.change == null ? null : metricChange(props.change, { ...(props.invert != null ? { invert: props.invert } : {}), ...(props.neutral != null ? { neutral: props.neutral } : {}), ...(props.absolute ? { absolute: props.absolute } : {}) })));
</script>

<template>
  <div :class="styles.comparison">
    <Badge
      v-if="c"
      pill
      size="xs"
      :intent="c.intent"
      :appearance="bare ? 'plain' : 'soft'"
      :type="c.direction === 'flat' ? 'label' : 'leftIcon'"
      :class="[styles.delta, bare && styles.deltaBare]"
    >
      <template v-if="c.direction !== 'flat'" #leadingIcon>
        <TrendIcon :direction="c.direction" :class="styles.deltaGlyph" />
      </template>
      <!-- The space lives in the expression: the template compiler drops a trailing one. -->
      <VisuallyHidden>{{ `${c.spoken} ` }}</VisuallyHidden>
      <span aria-hidden="true">{{ c.text }}</span>
    </Badge>
    <span v-if="slots.default" :class="styles.text"><NarrowSlot><slot /></NarrowSlot></span>
  </div>
</template>
