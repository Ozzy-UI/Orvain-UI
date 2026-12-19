<script setup lang="ts">
import { computed } from 'vue';
import { compactNumber, metricDigits } from '@orvain/utils';
import AnimatedNumber from '../AnimatedNumber/AnimatedNumber.vue';
import type { MetricValueProps } from './types';

import VisuallyHidden from '../VisuallyHidden/VisuallyHidden.vue';
import styles from '@orvain/styles/components/MetricParts/MetricParts.module.css';

const props = withDefaults(defineProps<MetricValueProps>(), { size: 'lg', variant: 'metric', compact: false, roll: false });
const sizeClass = { sm: styles.sizeS, md: styles.sizeM, lg: styles.sizeL, xl: styles.sizeXl, inherit: undefined };
const variantClass = { metric: undefined, stat: styles.stat, display: styles.display };
const full = (n: number) => n.toLocaleString('en-US', props.decimals == null ? undefined : { minimumFractionDigits: props.decimals, maximumFractionDigits: props.decimals });
const text = (n: number) => (props.compact ? compactNumber(n) : full(n));
const counted = (n: number) => text(props.decimals == null && Number.isInteger(props.value) ? Math.round(n) : n);
const shown = computed(() => (typeof props.value === 'number' ? text(props.value) : props.value));
const spoken = computed(() => props.label ?? `${props.currency ?? ''}${typeof props.value === 'number' ? full(props.value) : props.value}${props.unit ? ` ${props.unit}` : ''}`);
const digits = computed(() => metricDigits(shown.value));
</script>

<template>
  <span :class="[styles.value, sizeClass[size], variantClass[variant]]">
    <span aria-hidden="true" style="display: contents">
      <span v-if="currency" :class="styles.currency">{{ currency }}</span>
      <span v-if="roll" :class="styles.digits">
        <template v-for="(c, i) in digits" :key="digits.length - i">
          <span v-if="c.strip.length" :class="styles.digit">
            <span :class="styles.sizer">{{ c.char }}</span>
            <span :class="styles.strip" :style="{ '--digit': Number(c.char), '--i': i }">
              <span v-for="d in c.strip" :key="d">{{ d }}</span>
            </span>
          </span>
          <span v-else>{{ c.char }}</span>
        </template>
      </span>
      <AnimatedNumber v-else-if="count && typeof value === 'number'" :value="value" :format="counted" v-bind="typeof count === 'number' ? { duration: count } : {}" />
      <span v-else>{{ shown }}</span>
      <span v-if="unit" :class="styles.unit">{{ unit }}</span>
    </span>
    <VisuallyHidden>{{ spoken }}</VisuallyHidden>
  </span>
</template>
