<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { chartPaths, dateOf, fmt, niceMax, series, xLabelIndexes, type RangeKey } from './data';

const props = defineProps<{ range: RangeKey }>();
const GRID = 4; // horizontal gridlines: 0, 1/3, 2/3, max

const values = computed(() => series[props.range]);
const n = computed(() => values.value.length);
const max = computed(() => niceMax(Math.max(...values.value)));
const paths = computed(() => chartPaths(values.value, max.value));
const plot = ref<HTMLDivElement | null>(null);
const lineEl = ref<SVGPathElement | null>(null);
const hover = ref<number | null>(null);
const drawing = ref(true); // the line draws in once, on first paint

// The line uses a non-scaling stroke, so its dash length is in screen pixels.
onMounted(() => {
  const box = plot.value?.getBoundingClientRect();
  if (!box || !lineEl.value) return;
  const v = values.value;
  let len = 0;
  for (let i = 1; i < v.length; i++) {
    len += Math.hypot(box.width / (v.length - 1), ((v[i] - v[i - 1]) / max.value) * box.height);
  }
  lineEl.value.style.setProperty('--len', String(Math.ceil(len) + 2));
});

function onMove(e: PointerEvent) {
  const box = plot.value?.getBoundingClientRect();
  if (!box) return;
  const ratio = Math.min(1, Math.max(0, (e.clientX - box.left) / box.width));
  hover.value = Math.round(ratio * (n.value - 1));
}

const left = computed(() => (hover.value === null ? 0 : (hover.value / (n.value - 1)) * 100));
const tipShift = computed(() =>
  hover.value !== null && hover.value > (n.value - 1) / 2 ? 'translateX(calc(-100% - 12px))' : 'translateX(12px)',
);
const yLabels = computed(() =>
  Array.from({ length: GRID }, (_, i) => ({ top: 100 - (i / (GRID - 1)) * 100, text: fmt(Math.round((max.value / (GRID - 1)) * i)) })),
);
const xLabels = computed(() => xLabelIndexes(n.value).map((i) => ({ left: (i / (n.value - 1)) * 100, text: dateOf(props.range, i) })));
</script>

<template>
  <div class="chart" role="img" :aria-label="`Conversations per day, last ${range}`">
    <div class="ylabels" aria-hidden="true">
      <span v-for="(l, i) in yLabels" :key="i" :style="{ top: `${l.top}%` }">{{ l.text }}</span>
    </div>
    <div class="plot-col">
      <div ref="plot" class="plot" @pointermove="onMove" @pointerdown="onMove" @pointerleave="hover = null">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="area-fade" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stop-color="var(--orvain-color-brand-content-default)" stop-opacity="0.22" />
              <stop offset="1" stop-color="var(--orvain-color-brand-content-default)" stop-opacity="0" />
            </linearGradient>
          </defs>
          <line v-for="i in GRID" :key="i" class="grid-line" x1="0" x2="100" :y1="((i - 1) / (GRID - 1)) * 100" :y2="((i - 1) / (GRID - 1)) * 100" />
          <path :class="drawing ? 'area draw' : 'area'" :d="paths.area" />
          <path ref="lineEl" :class="drawing ? 'line draw' : 'line'" :d="paths.line" @animationend="drawing = false" />
        </svg>
        <template v-if="hover !== null">
          <div class="rule" :style="{ left: `${left}%` }" />
          <div class="tip" :style="{ left: `${left}%`, transform: tipShift }">
            <span>{{ dateOf(range, hover, true) }}</span>
            <b>{{ fmt(values[hover]) }}</b>
          </div>
        </template>
      </div>
      <div class="xlabels" aria-hidden="true">
        <span v-for="l in xLabels" :key="l.left" :style="{ left: `${l.left}%` }">{{ l.text }}</span>
      </div>
    </div>
  </div>
</template>
