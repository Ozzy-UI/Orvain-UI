<script setup lang="ts">
import type { ChartLegendEntry } from '@orvain/utils';
import LegendItem from '../LegendItem/LegendItem.vue';
import type { LegendMarkerType } from '../LegendMarker/LegendMarker.vue';
import ChartNodeView from './ChartNodeView.vue';
import ChartPatterns from './ChartPatterns.vue';
import { TONE_PAINT } from './tonePaint';
import styles from '@orvain/styles/components/Chart/Chart.module.css';

defineProps<{ entries: readonly ChartLegendEntry[]; hidden: ReadonlySet<string> }>();
const emit = defineEmits<{ (e: 'toggle', key: string): void }>();

const NO_HIDDEN: ReadonlySet<string> = new Set();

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
</script>

<template>
  <ul :class="styles.legend">
    <li v-for="(e, i) in entries" :key="`${e.label}-${i}`" :class="e.key ? undefined : styles.legendNote">
      <LegendItem
        size="xs"
        :label="e.label"
        :marker="e.tone === 'none' ? 'none' : TEXTURE_MARKER[e.texture ?? 'solid']"
        :color="e.tone === 'none' ? 'grey' : TONE_PAINT[e.tone]"
        :pressed="e.key ? !hidden.has(e.key) : undefined"
        @pressed-change="e.key && emit('toggle', e.key)"
      >
        <template v-if="e.art" #art>
          <svg :class="styles.legendArt" :width="e.art.w" :height="e.art.h" :viewBox="`0 0 ${e.art.w} ${e.art.h}`" aria-hidden="true" focusable="false">
            <defs><ChartPatterns :patterns="e.art.patterns" /></defs>
            <ChartNodeView v-for="(n, j) in e.art.nodes" :key="j" :node="n" :hidden="NO_HIDDEN" />
          </svg>
        </template>
      </LegendItem>
    </li>
  </ul>
</template>
