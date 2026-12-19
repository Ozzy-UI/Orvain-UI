<script setup lang="ts">
import type { UsageTargetMeter } from '@orvain/utils';
import base from '@orvain/styles/components/blocks/progress/ProgressBase/ProgressBase.module.css';
import styles from '@orvain/styles/components/blocks/progress/ProgressRanges/ProgressRanges.module.css';
import ProgressMeta from './ProgressMeta.vue';
import RangeSegmented from './RangeSegmented.vue';
import { useProgressText } from './useProgressText';
import Heading from '../../../Heading/Heading.vue';

/** The card's title and meta, with the meter switch. Internal to the usage blocks. */
defineProps<{ title: string; meta: string; meters: readonly UsageTargetMeter[]; value: string }>();
defineEmits<{ change: [key: string] }>();
const t = useProgressText();
</script>

<template>
  <div :class="base.hd">
    <div :class="styles.tt">
      <Heading :level="3" :size="16" weight="semiBold" :leading="20">{{ title }}</Heading>
      <ProgressMeta>{{ meta }}</ProgressMeta>
    </div>
    <div>
      <RangeSegmented :label="t('data.progress.usage.meter')" :options="meters.map((m) => ({ value: m.key, text: m.title }))" :value="value" @change="(k: string) => $emit('change', k)" />
    </div>
  </div>
</template>
