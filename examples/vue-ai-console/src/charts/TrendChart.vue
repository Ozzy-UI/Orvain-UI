<script setup lang="ts">
import { computed, ref } from 'vue';
import { dateOf, fmt, niceMax, pct, series, smoothPath, sum, xLabelIndexes, type RangeKey } from '../data';
import { reducedMotion, useInView, useSize } from '../ui';

// Conversations: total (line + soft area) and resolved by Copilot.
const props = defineProps<{ range: RangeKey }>();
const GRID = 4; // horizontal gridlines: 0, 1/3, 2/3, max

const plot = ref<HTMLDivElement | null>(null);
const view = ref<HTMLDivElement | null>(null);
const size = useSize(plot);
const seen = useInView(view);
const hover = ref<number | null>(null);

const s = computed(() => series[props.range]);
const n = computed(() => s.value.total.length);
const max = computed(() => niceMax(Math.max(...s.value.total)));
const x = (i: number) => (i / (n.value - 1)) * size.value.w;
const y = (v: number) => size.value.h - (v / max.value) * size.value.h;
const totalLine = computed(() => smoothPath(s.value.total.map((v, i) => [x(i), y(v)])));
const resolvedLine = computed(() => smoothPath(s.value.resolved.map((v, i) => [x(i), y(v)])));
const area = computed(() => `${totalLine.value} L${size.value.w} ${size.value.h} L0 ${size.value.h} Z`);
const motion = computed(() => (seen.value ? (reducedMotion() ? 'still' : 'draw') : 'pending'));
const label = computed(
  () => `Conversations per day over the last ${n.value} days: ${fmt(sum(s.value.total))} in total, ${fmt(sum(s.value.resolved))} resolved by Copilot`,
);

function onMove(e: PointerEvent) {
  const box = plot.value?.getBoundingClientRect();
  if (!box) return;
  const ratio = Math.min(1, Math.max(0, (e.clientX - box.left) / box.width));
  hover.value = Math.round(ratio * (n.value - 1));
}
</script>

<template>
  <div ref="view" class="trend">
    <div class="ylabels" aria-hidden="true">
      <span v-for="i in GRID" :key="i" :style="{ top: `${100 - ((i - 1) / (GRID - 1)) * 100}%` }">
        {{ fmt(Math.round((max / (GRID - 1)) * (i - 1))) }}
      </span>
    </div>
    <div class="plot-col">
      <div
        ref="plot"
        class="plot"
        role="img"
        :aria-label="label"
        @pointermove="onMove"
        @pointerdown="onMove"
        @pointerleave="hover = null"
      >
        <svg v-if="size.w > 0" :width="size.w" :height="size.h" aria-hidden="true">
          <defs>
            <linearGradient id="trend-fade" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stop-color="var(--brand)" stop-opacity="0.16" />
              <stop offset="1" stop-color="var(--brand)" stop-opacity="0" />
            </linearGradient>
          </defs>
          <line
            v-for="i in GRID"
            :key="i"
            class="gridline"
            x1="0"
            :x2="size.w"
            :y1="Math.round(((i - 1) / (GRID - 1)) * size.h) + 0.5"
            :y2="Math.round(((i - 1) / (GRID - 1)) * size.h) + 0.5"
          />
          <g :key="range" :class="motion">
            <path class="area" :d="area" />
            <path class="line line-total" :d="totalLine" pathLength="1" />
            <path class="line line-resolved" :d="resolvedLine" pathLength="1" />
          </g>
        </svg>
        <template v-if="hover !== null && size.w > 0">
          <div class="rule" :style="{ left: `${x(hover)}px` }" />
          <span class="pt pt-total" :style="{ left: `${x(hover)}px`, top: `${y(s.total[hover])}px` }" />
          <span class="pt pt-resolved" :style="{ left: `${x(hover)}px`, top: `${y(s.resolved[hover])}px` }" />
          <div :class="hover > (n - 1) / 2 ? 'tip tip-left' : 'tip'" :style="{ left: `${x(hover)}px` }">
            <span class="tip-date">{{ dateOf(n, hover, true) }}</span>
            <span class="tip-row"><i class="key key-total" />Total <b>{{ fmt(s.total[hover]) }}</b></span>
            <span class="tip-row"><i class="key key-resolved" />Resolved <b>{{ fmt(s.resolved[hover]) }}</b></span>
            <span class="tip-foot">{{ pct(s.resolved[hover], s.total[hover]) }} resolved by Copilot</span>
          </div>
        </template>
      </div>
      <div class="xlabels" aria-hidden="true">
        <span v-for="i in xLabelIndexes(n, size.w)" :key="i" :style="{ left: `${(i / (n - 1)) * 100}%` }">{{ dateOf(n, i) }}</span>
      </div>
    </div>
  </div>
</template>
