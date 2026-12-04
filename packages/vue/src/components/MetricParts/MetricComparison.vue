<script setup lang="ts">
import { computed } from 'vue';
import { metricChange } from '@orvain/utils';
import { iconChartChevronDown, iconChartChevronUp } from '@orvain/icons';
import Badge from '../Badge/Badge.vue';
import IconBase from '../Icon/IconBase.vue';
import TrendIcon from '../TrendIcon/TrendIcon.vue';
import VisuallyHidden from '../VisuallyHidden/VisuallyHidden.vue';
import { NarrowSlot } from './NarrowSlot';
import type { MetricComparisonProps } from './types';
import styles from '@orvain/styles/components/MetricParts/MetricParts.module.css';

const props = withDefaults(defineProps<MetricComparisonProps>(), { change: undefined, absolute: undefined, appearance: 'tinted' });
const slots = defineSlots<{ default?(): unknown }>();
const c = computed(() => (props.change == null ? null : metricChange(props.change, { ...(props.invert != null ? { invert: props.invert } : {}), ...(props.neutral != null ? { neutral: props.neutral } : {}), ...(props.absolute ? { absolute: props.absolute } : {}) })));
const tone = computed(() => (c.value?.intent === 'success' ? styles.deltaGood : c.value?.intent === 'error' ? styles.deltaBad : styles.deltaFlat));
</script>

<template>
  <div :class="styles.comparison">
    <Badge
      v-if="c"
      pill
      :size="appearance === 'ringed' ? 'md' : 'xs'"
      :intent="c.intent"
      :appearance="bare ? 'plain' : appearance === 'ringed' ? 'tintOutline' : 'soft'"
      :type="c.direction === 'flat' ? 'label' : 'leftIcon'"
      :class="[styles.delta, appearance === 'ringed' && styles.deltaRinged, bare && styles.deltaBare, bare && tone]"
    >
      <template v-if="c.direction !== 'flat'" #leadingIcon>
        <IconBase v-if="appearance === 'ringed'" :icon="c.direction === 'up' ? iconChartChevronUp : iconChartChevronDown" :size="16" :class="styles.deltaChevron" />
        <TrendIcon v-else :type="c.direction === 'up' ? 'trade-up' : 'trade-down'" :class="styles.deltaGlyph" />
      </template>
      <!-- The space lives in the expression: the template compiler drops a trailing one. -->
      <VisuallyHidden>{{ `${c.spoken} ` }}</VisuallyHidden>
      <span aria-hidden="true">{{ c.text }}</span>
    </Badge>
    <span v-if="slots.default" :class="styles.text"><NarrowSlot><slot /></NarrowSlot></span>
  </div>
</template>
