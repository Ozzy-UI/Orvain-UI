<script setup lang="ts">
import { computed, ref } from 'vue';
import { smoothPath } from '../data';
import { reducedMotion, useInView, useSize } from '../ui';

const props = defineProps<{ values: number[]; label: string }>();
const view = ref<HTMLDivElement | null>(null);
const plot = ref<HTMLDivElement | null>(null);
const seen = useInView(view);
const size = useSize(plot);
const pad = 4;
const pts = computed(() => {
  const min = Math.min(...props.values) - 0.05;
  const max = Math.max(...props.values) + 0.05;
  const { w, h } = size.value;
  return props.values.map((v, i) => [(i / (props.values.length - 1)) * (w - pad * 2) + pad, pad + (1 - (v - min) / (max - min)) * (h - pad * 2)] as [number, number]);
});
const line = computed(() => smoothPath(pts.value));
const last = computed(() => pts.value[pts.value.length - 1]);
</script>

<template>
  <div ref="view" class="spark" role="img" :aria-label="label">
    <div ref="plot" class="spark-plot">
      <svg v-if="size.w > 0" :width="size.w" :height="size.h" aria-hidden="true">
        <defs>
          <linearGradient id="spark-fade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="var(--brand)" stop-opacity="0.14" />
            <stop offset="1" stop-color="var(--brand)" stop-opacity="0" />
          </linearGradient>
        </defs>
        <g :class="seen ? (reducedMotion() ? 'still' : 'draw') : 'pending'">
          <path class="area area-spark" :d="`${line} L${last[0]} ${size.h} L${pts[0][0]} ${size.h} Z`" />
          <path class="line line-resolved" :d="line" pathLength="1" />
        </g>
        <circle v-if="seen" class="spark-end" :cx="last[0]" :cy="last[1]" r="3.5" />
      </svg>
    </div>
  </div>
</template>
