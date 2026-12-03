<script setup lang="ts">
import { computed, ref } from 'vue';
import { dateOf, fmt, series, smoothPath, sum, TARGET_PER_DAY, xLabelIndexes, type RangeKey } from '../data';
import { reducedMotion, useInView, useSize } from '../ui';

// Conversations resolved: one line, a target, a hover band.
const props = defineProps<{ range: RangeKey }>();
const plot = ref<HTMLElement | null>(null);
const view = ref<HTMLElement | null>(null);
const size = useSize(plot);
const seen = useInView(view);
const hover = ref<number | null>(null);

const data = computed(() => series[props.range]);
const n = computed(() => data.value.resolved.length);
// Round steps from zero: 0, 100, 200… so the target sits on a readable scale.
const scale = computed(() => {
  const peak = Math.max(...data.value.resolved);
  const step = peak > 300 ? 100 : 50;
  const hi = Math.ceil((peak * 1.05) / step) * step;
  return { lo: 0, hi, ticks: hi / step + 1 };
});
const x = (i: number) => (i / (n.value - 1)) * size.value.w;
const y = (v: number) => size.value.h - ((v - scale.value.lo) / (scale.value.hi - scale.value.lo)) * size.value.h;
const line = computed(() => smoothPath(data.value.resolved.map((v, i) => [x(i), y(v)])));
const area = computed(() => `${line.value} L${size.value.w} ${size.value.h} L0 ${size.value.h} Z`);
const motion = computed(() => (seen.value ? (reducedMotion() ? 'still' : 'draw') : 'pending'));
const bandW = computed(() => Math.max(4, Math.min(24, (size.value.w / (n.value - 1)) * 0.8)));
const target = computed(() => y(TARGET_PER_DAY));
const label = computed(
  () => `Conversations resolved per day over the last ${n.value} days, ${fmt(sum(data.value.resolved))} in total. Target ${TARGET_PER_DAY} a day.`,
);

function onMove(e: PointerEvent) {
  const box = plot.value?.getBoundingClientRect();
  if (!box) return;
  const ratio = Math.min(1, Math.max(0, (e.clientX - box.left) / box.width));
  hover.value = Math.round(ratio * (n.value - 1));
}
</script>

<template>
  <div ref="view" class="resolved">
    <div ref="plot" class="plot" role="img" :aria-label="label" @pointermove="onMove" @pointerdown="onMove" @pointerleave="hover = null">
      <svg v-if="size.w > 0" :width="size.w" :height="size.h" aria-hidden="true">
        <defs>
          <linearGradient id="resolved-fade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="var(--fg)" stop-opacity="0.08" />
            <stop offset="1" stop-color="var(--fg)" stop-opacity="0" />
          </linearGradient>
        </defs>
        <line
          v-for="i in scale.ticks"
          :key="i"
          class="gridline"
          x1="0"
          :x2="size.w"
          :y1="Math.round(((i - 1) / (scale.ticks - 1)) * size.h) + 0.5"
          :y2="Math.round(((i - 1) / (scale.ticks - 1)) * size.h) + 0.5"
        />
        <rect v-if="hover !== null" class="band" :x="x(hover) - bandW / 2" y="0" :width="bandW" :height="size.h" rx="2" />
        <line class="target" x1="0" :x2="size.w" :y1="target" :y2="target" />
        <g :key="range" :class="motion">
          <path class="area" :d="area" />
          <path class="line" :d="line" :pathLength="1" />
        </g>
        <circle class="end" :cx="x(n - 1)" :cy="y(data.resolved[n - 1])" r="4" />
        <circle v-if="hover !== null" class="hover-dot" :cx="x(hover)" :cy="y(data.resolved[hover])" r="4" />
      </svg>
      <span class="target-label" :style="{ top: `${target}px` }">Target {{ TARGET_PER_DAY }}</span>
      <div
        v-if="hover !== null && size.w > 0"
        :class="hover > (n - 1) * 0.6 ? 'tip tip-left' : 'tip'"
        :style="{ left: `${x(hover)}px`, top: `${Math.max(0, y(data.resolved[hover]) - 24)}px` }"
      >
        <span class="tip-date">{{ dateOf(n, hover, true) }}</span>
        <span class="tip-row"><i class="dot dot-strong" /><b>{{ fmt(data.resolved[hover]) }}</b> Resolved</span>
        <span class="tip-row"><i class="dot" /><b>{{ fmt(data.total[hover]) }}</b> Opened</span>
      </div>
    </div>
    <div class="ylabels" aria-hidden="true">
      <span v-for="i in scale.ticks" :key="i" :style="{ top: `${((i - 1) / (scale.ticks - 1)) * 100}%` }">
        {{ fmt(Math.round(scale.hi - ((scale.hi - scale.lo) / (scale.ticks - 1)) * (i - 1))) }}
      </span>
    </div>
    <div class="xlabels" aria-hidden="true">
      <span v-for="i in xLabelIndexes(n, size.w)" :key="i" :style="{ left: `${(i / (n - 1)) * 100}%` }">{{ dateOf(n, i) }}</span>
    </div>
  </div>
</template>
