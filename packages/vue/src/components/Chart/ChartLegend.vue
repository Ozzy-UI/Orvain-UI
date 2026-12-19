<script setup lang="ts">
import type { ChartLegendEntry } from '@orvain/utils';
import { computed } from 'vue';
import LegendGroup, { type LegendGroupItem } from '../LegendGroup/LegendGroup.vue';
import type { LegendMarkerType } from '../LegendMarker/LegendMarker.vue';
import LegendMarker from '../LegendMarker/LegendMarker.vue';
import { TONE_PAINT } from './tonePaint';
import styles from '@orvain/styles/components/Chart/Chart.module.css';

const props = defineProps<{ entries: readonly ChartLegendEntry[]; hidden: ReadonlySet<string> }>();
const emit = defineEmits<{ (e: 'toggle', key: string): void }>();

/** The LegendMarker key of each legend texture (a plain disc when unset). */
const TEXTURE_MARKER: Record<NonNullable<ChartLegendEntry['texture']>, LegendMarkerType | 'none'> = {
  solid: 'flat-dot',
  text: 'none',
  none: 'none',
  target: 'flat-target',
  soft: 'flat-soft',
  box: 'flat-box',
  tick: 'flat-tick',
  hatch: 'flat-hatch',
  dot: 'flat-dots',
  ring: 'flat-ring',
  dash: 'flat-dash',
  line: 'flat-line',
};

const markerOf = (e: ChartLegendEntry): LegendMarkerType | 'none' => (e.tone === 'none' ? 'none' : TEXTURE_MARKER[e.texture ?? 'solid']);

/** The chart's key: ONE LegendGroup list. Entries with a series hide and show it; a note or a drawing with no series is a plain key. */
const items = computed<LegendGroupItem[]>(() =>
  props.entries.map((e) => ({
    key: e.key ?? e.label,
    label: e.label,
    color: e.tone === 'none' ? 'grey' : TONE_PAINT[e.tone],
    marker: markerOf(e),
    art: !!e.scale,
    toggle: !!e.key,
    className: e.key ? undefined : styles.legendNote,
  })),
);
const scaleOf = (index: number) => props.entries[index]?.scale;
/** A scale's steps for LegendMarker: a step's `tone` becomes its paint. */
const stepsOf = (index: number) => scaleOf(index)!.steps.map(({ tone, ...s }) => (tone && tone !== 'none' ? { ...s, paint: TONE_PAINT[tone] } : s));
const toneOf = (index: number) => {
  const tone = props.entries[index]?.tone;
  return !tone || tone === 'none' ? 'grey' : TONE_PAINT[tone];
};
</script>

<template>
  <div :class="styles.legend">
    <LegendGroup size="xs" marker="flat-dot" :items="items" :hidden="hidden" @toggle="(key: string) => emit('toggle', key)">
      <template #art="{ index }">
        <LegendMarker v-if="scaleOf(index)" type="scale" :scale-kind="scaleOf(index)!.kind" :steps="stepsOf(index)" :color="toneOf(index)" />
      </template>
    </LegendGroup>
  </div>
</template>
