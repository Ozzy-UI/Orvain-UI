<script setup lang="ts">
import { computed, ref } from 'vue';
import { chartConstants, type ChartScene } from '@orvain/utils';
import ChartNodeView from './ChartNodeView.vue';
import ChartPatterns from './ChartPatterns.vue';
import styles from '@orvain/styles/components/Chart/Chart.module.css';

const { DOT, HIT } = chartConstants;
const props = defineProps<{ scene: ChartScene; active: number | null; hidden: ReadonlySet<string> }>();
const activeMark = computed(() => (props.active != null ? props.scene.marks[props.active] : undefined));
const dimmed = computed(() => (props.scene.dim && activeMark.value ? activeMark.value.series : null));
const emit = defineEmits<{
  (e: 'markEnter', index: number, ev: PointerEvent): void;
  (e: 'markMove', ev: PointerEvent): void;
  (e: 'markClick', index: number): void;
  (e: 'brush', axis: string, y: number, phase: 'start' | 'move' | 'end'): void;
}>();

const svgEl = ref<SVGSVGElement | null>(null);
const lit = computed(() => new Set<number>(activeMark.value?.with ?? []));
const brushY = (e: PointerEvent) => e.clientY - (svgEl.value?.getBoundingClientRect().top ?? 0);
function brushDown(e: PointerEvent, id: string) {
  e.preventDefault();
  (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
  emit('brush', id, brushY(e), 'start');
}
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const dotClass = (d: { tone: string; hollow?: boolean | undefined }) => [styles.crossDot, d.hollow ? styles.fCard : (styles as Record<string, string>)[`f${cap(d.tone)}`], d.hollow && (styles as Record<string, string>)[`s${cap(d.tone)}`]];
</script>

<template>
  <svg
    ref="svgEl"
    :class="[styles.svg, active != null && styles.hov]"
    :width="scene.w"
    :height="scene.h"
    :viewBox="`0 0 ${scene.w} ${scene.h}`"
    aria-hidden="true"
    focusable="false"
    @pointermove="emit('markMove', $event)"
  >
    <defs>
      <ChartPatterns :patterns="scene.patterns" />
      <clipPath v-for="c in scene.clips" :id="c.id" :key="c.id"><rect :x="c.x" :y="c.y" :width="c.w" :height="c.h" /></clipPath>
    </defs>
    <g><ChartNodeView v-for="(n, i) in scene.bg" :key="i" :node="n" :hidden="hidden" :dimmed="dimmed" /></g>
    <g>
      <!-- eslint-disable-next-line vuejs-accessibility/click-events-have-key-events, vuejs-accessibility/no-static-element-interactions -- clicking is a pointer shortcut; Enter on the focused data layer folds the same mark -->
      <g
        v-for="(m, i) in scene.marks"
        :key="i"
        :class="[styles.mk, (active === i || lit.has(i)) && styles.on, hidden.has(m.series) && styles.off, activeMark?.hg != null && m.hg !== activeMark.hg && styles.hold, m.toggle != null && styles.fold]"
        :data-series="m.series"
        @pointerenter="emit('markEnter', i, $event)"
        @click="m.toggle != null && emit('markClick', i)"
      >
        <rect v-if="m.hit" :class="[styles.hit, m.wash && styles.hitWash]" :x="m.hit[0]" :y="m.hit[1]" :width="m.hit[2]" :height="m.hit[3]" />
        <ChartNodeView v-for="(n, j) in m.nodes" :key="j" :node="n" :hidden="hidden" :dimmed="dimmed" />
      </g>
    </g>
    <g><ChartNodeView v-for="(n, i) in scene.fg" :key="i" :node="n" :hidden="hidden" :dimmed="dimmed" /></g>
    <path v-if="activeMark?.guide" :class="styles.guide" :d="activeMark.guide" aria-hidden="true" />
    <g v-if="activeMark?.pins" aria-hidden="true"><ChartNodeView v-for="(n, i) in activeMark.pins" :key="i" :node="n" :hidden="hidden" :dimmed="null" /></g>
    <template v-if="scene.filter">
      <rect
        v-for="a in scene.filter.axes"
        :key="a.id"
        :class="styles.axHit"
        :x="a.x - HIT.axisHalf"
        :y="a.top - HIT.axisPad"
        :width="HIT.axisHalf * 2"
        :height="a.bottom - a.top + HIT.axisPad * 2"
        @pointerdown="brushDown($event, a.id)"
        @pointermove="emit('brush', a.id, brushY($event), 'move')"
        @pointerup="emit('brush', a.id, brushY($event), 'end')"
      />
    </template>
    <g v-if="activeMark && (scene.crosshair || activeMark.dots) && activeMark.x != null" aria-hidden="true">
      <line v-if="scene.crosshair" :class="styles.cross" :x1="activeMark.x" :x2="activeMark.x" :y1="scene.crosshair.top" :y2="scene.crosshair.bottom" />
      <circle v-for="(d, i) in activeMark.dots ?? []" :key="i" :class="dotClass(d)" :cx="d.x" :cy="d.y" :r="DOT.hover" />
    </g>
  </svg>
</template>
