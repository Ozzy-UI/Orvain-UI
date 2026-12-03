<script setup lang="ts">
import { ref } from 'vue';
import { fmt, heat, heatLevel, slotLabel, slots, weekdays } from '../data';

// Busy hours: 7 weekdays x 12 two-hour slots.
const box = ref<HTMLDivElement | null>(null);
const tip = ref<{ d: number; s: number; x: number; y: number } | null>(null);
function show(d: number, s: number, e: PointerEvent) {
  const b = box.value?.getBoundingClientRect();
  const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
  if (!b) return;
  tip.value = { d, s, x: r.left - b.left + r.width / 2, y: r.top - b.top };
}
</script>

<template>
  <div ref="box" class="heat" @pointerleave="tip = null">
    <div class="heat-grid" role="img" aria-label="Conversations by weekday and time of day. Busiest: weekdays from 10:00 to 12:00.">
      <span />
      <span v-for="h in slots" :key="h" class="heat-hour" aria-hidden="true">{{ h % 6 === 0 ? slotLabel(h).slice(0, 2) : '' }}</span>
      <div v-for="(day, d) in weekdays" :key="day" class="heat-row">
        <span class="heat-day" aria-hidden="true">{{ day }}</span>
        <span
          v-for="(v, s) in heat[d]"
          :key="s"
          :class="['cell', `l${heatLevel(v)}`, { on: tip && tip.d === d && tip.s === s }]"
          @pointerenter="show(d, s, $event)"
        />
      </div>
    </div>
    <div class="heat-foot">
      <span>Times in UTC</span>
      <span class="heat-scale" aria-hidden="true">
        Less
        <i v-for="l in [0, 1, 2, 3, 4]" :key="l" :class="`cell l${l}`" />
        More
      </span>
    </div>
    <div v-if="tip" class="tip heat-tip" :style="{ left: `${tip.x}px`, top: `${tip.y}px` }" role="status">
      <span class="tip-date">{{ weekdays[tip.d] }} · {{ slotLabel(slots[tip.s]) }}–{{ slotLabel((slots[tip.s] + 2) % 24) }}</span>
      <b>{{ fmt(heat[tip.d][tip.s]) }} conversations</b>
    </div>
  </div>
</template>
