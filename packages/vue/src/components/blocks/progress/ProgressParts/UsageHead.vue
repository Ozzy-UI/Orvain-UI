<script setup lang="ts">
import type { UsageTargetMeter } from '@orvain/utils';
import styles from '@orvain/styles/components/blocks/progress/ProgressRanges/ProgressRanges.module.css';
import RangeSegmented from './RangeSegmented.vue';
import { useProgressText } from './useProgressText';
import Heading from '../../../Heading/Heading.vue';
import Text from '../../../Text/Text.vue';

/** The card's title and meta, with the meter switch. Internal to the usage blocks. */
defineProps<{ title: string; meta: string; meters: readonly UsageTargetMeter[]; value: string }>();
defineEmits<{ change: [key: string] }>();
const t = useProgressText();
</script>

<template>
  <div :class="styles.hd">
    <div :class="styles.tt">
      <Heading :level="3" :size="16" weight="semiBold" :leading="20">{{ title }}</Heading>
      <Text as="span" :size="12" weight="medium" :leading="1.45" tone="mutedOnFill" numeric :class="styles.meta">{{ meta }}</Text>
    </div>
    <div>
      <RangeSegmented :label="t('data.progress.usage.meter')" :options="meters.map((m) => ({ value: m.key, text: m.title }))" :value="value" @change="(k: string) => $emit('change', k)" />
    </div>
  </div>
</template>
