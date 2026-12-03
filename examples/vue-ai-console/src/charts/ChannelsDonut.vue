<script setup lang="ts">
import { computed, ref } from 'vue';
import { channels, fmt, pct, TOTAL } from '../data';
import { reducedMotion, useInView } from '../ui';

const R = 52;
const C = 2 * Math.PI * R;
const GAP = 4; // arc length left empty between segments

const el = ref<HTMLDivElement | null>(null);
const seen = useInView(el);
const active = ref<string | null>(null);
const arcs = (() => {
  let start = 0;
  return channels.map((c) => {
    const len = (c.value / TOTAL) * C;
    const arc = { ...c, len: Math.max(0, len - GAP), offset: -start };
    start += len;
    return arc;
  });
})();
const current = computed(() => channels.find((c) => c.key === active.value));
const label = channels.map((c) => `${c.label} ${pct(c.value, TOTAL)}`).join(', ');
</script>

<template>
  <div ref="el" class="donut-wrap">
    <div class="donut">
      <svg viewBox="0 0 128 128" role="img" :aria-label="label">
        <circle class="donut-track" cx="64" cy="64" :r="R" />
        <circle
          v-for="a in arcs"
          :key="a.key"
          :class="['arc', `ch-${a.key}`, { dim: active && active !== a.key }]"
          cx="64"
          cy="64"
          :r="R"
          :stroke-dasharray="`${seen || reducedMotion() ? a.len : 0} ${C}`"
          :stroke-dashoffset="a.offset"
          @pointerenter="active = a.key"
          @pointerleave="active = null"
        />
      </svg>
      <div class="donut-center" aria-hidden="true">
        <span class="donut-num">{{ fmt(current ? current.value : TOTAL) }}</span>
        <span class="donut-label">{{ current ? current.label : 'Conversations' }}</span>
      </div>
    </div>
    <ul class="channel-list">
      <li
        v-for="c in channels"
        :key="c.key"
        :class="active === c.key ? 'on' : active ? 'dim' : ''"
        @pointerenter="active = c.key"
        @pointerleave="active = null"
      >
        <i :class="`swatch ch-${c.key}`" />
        <span class="legend-label">{{ c.label }}</span>
        <span class="legend-count">{{ fmt(c.value) }}</span>
        <span class="legend-value">{{ pct(c.value, TOTAL) }}</span>
      </li>
    </ul>
  </div>
</template>
