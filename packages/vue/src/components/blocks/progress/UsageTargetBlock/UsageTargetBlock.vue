<script lang="ts">
export interface UsageTargetMeter {
  key: string;
  /** The meter's name ("Seats"). */
  title: string;
  /** Glyph of the meter in the stacked look. */
  icon?: string;
  used: number;
  total: number;
  /** The target. */
  goal: number;
  /** The step the target moves by. */
  step: number;
  /** Used at the same point last period (for the change line). */
  prev: number;
  /** After the figure: " seats". */
  unit: string;
  /** After a short figure: " GB" (empty for seats and calls). */
  shortUnit?: string;
  /** How figures are written: plain, thousands as 61k, or grouped digits. Default plain. */
  format?: string;
}

export interface UsageTargetBlockProps {
  /** The meters the switch offers: used, total, target, step and last period. */
  meters: UsageTargetMeter[];
  /** The card's title. Default "Plan usage". */
  title?: string;
  /** The line under the title. */
  meta?: string;
  /** Where the period ends, as written. Default "1 December". */
  periodEnd?: string;
}
</script>

<script setup lang="ts">
import { iconAdd01, iconArrowDownRight, iconArrowUpRightRounded, iconEdit02, iconMinusRounded } from '@orvain/icons';
import { computed, onBeforeUnmount, ref } from 'vue';
import { createUsageMachine, usageChange, usageFigure, usageShort, usageStatus } from '@orvain/utils';
import styles from '@orvain/styles/components/blocks/progress/ProgressRanges/ProgressRanges.module.css';
import ProgressGlyph from '../ProgressParts/ProgressGlyph.vue';
import { RollText } from '../../../RollText';
import UsageBar from '../ProgressParts/UsageBar.vue';
import UsageHead from '../ProgressParts/UsageHead.vue';
import UsagePill from '../ProgressParts/UsagePill.vue';
import { useFocusRequest } from '../ProgressParts/useFocusRequest';
import { useProgressHold } from '../ProgressParts/useHold';
import { useProgressStore } from '../ProgressParts/useStore';
import { useProgressText } from '../ProgressParts/useProgressText';
import IconButton from '../../../IconButton/IconButton.vue';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import Badge from '../../../Badge/Badge.vue';

/**
 * Usage against a target, refined: one bar, one target line, a scale instead of the tick meter.
 * A switch between meters, the figure of the total, a bar with a hatched remainder and a target
 * marker with its tag, a status pill (under, on or over target), the change against last month and
 * an Edit target stepper that repeats while held.
 */
const props = defineProps<UsageTargetBlockProps>();
const emit = defineEmits<{
  /** A target moved. */
  targetChange: [key: string, goal: number];
}>();
const t = useProgressText();
const key = ref((props.meters[0] as UsageTargetMeter).key);
const editing = ref(false);
const machine = createUsageMachine(props.meters);
machine.listen({ onTargetChange: (k, g) => emit('targetChange', k, g) });
onBeforeUnmount(machine.destroy);
const state = useProgressStore(machine.store);
const { register, request } = useFocusRequest();

const index = computed(() => Math.max(0, props.meters.findIndex((m) => m.key === key.value)));
const m = computed(() => props.meters[index.value] as UsageTargetMeter);
const goal = computed(() => state.value.goals[index.value] as number);
const change = computed(() => usageChange(m.value));
const lower = useProgressHold(() => machine.step(index.value, -1));
const raise = useProgressHold(() => machine.step(index.value, 1));
const edit = () => {
  request('raise');
  editing.value = true;
};
const done = () => {
  request('edit');
  editing.value = false;
};
</script>

<template>
  <div :class="styles.root">
    <div :class="[styles.mock, styles.mockUsage]">
      <div :class="[styles.card, styles.u]">
        <UsageHead :title="title ?? t('data.progress.usage.title')" :meta="meta ?? t('data.progress.usage.meta')" :meters="meters" :value="key" @change="(k) => (key = k)" />
        <div :class="styles.figrow">
          <span :class="styles.fig">
            <span :class="styles.n"><RollText look="digits" :class="styles.roll" :value="usageFigure(m, m.used)" /></span>
            <span :class="styles.u">{{ t('data.progress.usage.ofTotal', { total: `${usageFigure(m, m.total)}${m.unit}` }) }}</span>
          </span>
          <span
            ><UsagePill :over="m.used > goal">{{ usageStatus(t, m, goal) }}</UsagePill></span
          >
        </div>
        <div>
          <div :class="styles.barw"><UsageBar :meter="m" :goal="goal" /></div>
          <div :class="[styles.scale, styles.ax]" aria-hidden="true">
            <span style="left: 0">0</span>
            <span style="left: 50%">{{ usageShort(m, m.total / 2) }}</span>
            <span style="left: 100%">{{ usageShort(m, m.total) }}</span>
          </div>
        </div>
        <div :class="styles.ft">
          <Badge intent="neutral" appearance="plain" size="xs" type="leftIcon" :class="styles.quiet">
            <template #leadingIcon><ProgressGlyph :glyph="change >= 0 ? iconArrowUpRightRounded : iconArrowDownRight" :size="14" /></template>
            {{ t(change >= 0 ? 'data.progress.usage.up' : 'data.progress.usage.down', { percent: Math.abs(change) }) }}
          </Badge>
          <span>
            <span v-if="editing" :class="styles.edit" role="group" :aria-label="t('data.progress.usage.targetWord')">
              <IconButton :size="32" look="soft" shape="round" :aria-label="t('data.progress.usage.lower')" v-on="lower"><ProgressGlyph :glyph="iconMinusRounded" /></IconButton>
              <span :class="styles.v" aria-live="polite">{{ usageShort(m, goal) }}</span>
              <IconButton :ref="register('raise')" :size="32" look="soft" shape="round" :aria-label="t('data.progress.usage.raise')" v-on="raise"><ProgressGlyph :glyph="iconAdd01" /></IconButton>
              <FlatButton variant="primary" intent="neutral" size="xsm" pill :left-icon="false" :right-icon="false" @click="done">{{ t('data.progress.usage.done') }}</FlatButton>
            </span>
            <FlatButton v-else :ref="register('edit')" variant="tertiary" intent="neutral" size="xsm" pill :right-icon="false" @click="edit"><template #swapLeftIcon><ProgressGlyph :glyph="iconEdit02" /></template>{{ t('data.progress.usage.editTarget') }}</FlatButton>
          </span>
        </div>
      </div>
    </div>
  </div>
</template>
