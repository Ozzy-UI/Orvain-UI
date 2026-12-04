<script setup lang="ts" generic="K extends ChartKind">
import { computed, onBeforeUnmount, onMounted, ref, useAttrs, useId, watch } from 'vue';
import {
  buildChart,
  chartSpecs,
  brushDrag,
  brushGrab,
  brushKey,
  brushPress,
  describeMark,
  markBounds,
  nextChartIndex,
  nextGridCell,
  placeChartTip,
  type ChartBrushDrag,
  type ChartData,
  type ChartFilters,
  type ChartKind,
} from '@orvain/utils';
import ChartDataTable from '../../internal/ChartDataTable.vue';
import FlatButton from '../FlatButton/FlatButton.vue';
import VisuallyHidden from '../VisuallyHidden/VisuallyHidden.vue';
import ChartLegend from './ChartLegend.vue';
import ChartSceneView from './ChartSceneView.vue';
import ChartValueCard from './ChartValueCard.vue';
import type { ChartProps } from './types';
import styles from '@orvain/styles/components/Chart/Chart.module.css';

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<ChartProps<K>>(), { legend: true });
const emit = defineEmits<{ activeChange: [index: number | null, title: string | null] }>();
const attrs = useAttrs();

const DEFAULT_WIDTH = 560;
const uid = `chart-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
const plotRef = ref<HTMLDivElement | null>(null);
const tipRef = ref<InstanceType<typeof ChartValueCard> | null>(null);
const measured = ref<number | null>(null);
const w = computed(() => props.width ?? measured.value ?? DEFAULT_WIDTH);

let ro: ResizeObserver | undefined;
let io: IntersectionObserver | undefined;
const motion = ref<'' | 'pre' | 'anim'>('');
onMounted(() => {
  const el = plotRef.value;
  if (!el) return;
  if (props.width == null) {
    const read = () => {
      if (Math.abs((measured.value ?? 0) - el.clientWidth) >= 1) measured.value = Math.floor(el.clientWidth);
    };
    read();
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(read);
      ro.observe(el);
    }
  }
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || typeof IntersectionObserver === 'undefined') return;
  motion.value = 'pre';
  io = new IntersectionObserver((entries) => {
    if (entries.some((en) => en.isIntersecting)) {
      io?.disconnect();
      requestAnimationFrame(() => {
        motion.value = 'anim';
      });
    }
  }, { threshold: 0.2 });
  io.observe(el);
});
onBeforeUnmount(() => {
  ro?.disconnect();
  io?.disconnect();
});

// brush charts: the window the reader chose (null: the chart's own)
const win = ref<readonly [number, number] | null>(null);
let drag: ChartBrushDrag | null = null;

// ranges kept on brushable axes
const filters = ref<ChartFilters>({});
const folded = ref<ReadonlySet<string>>(new Set());
const model = computed(() =>
  buildChart(props.kind, { uid, width: w.value, height: props.height, variant: props.variant, folded: folded.value, data: props.data as ChartData<K> | undefined, summary: props.summary, window: win.value ?? undefined, filters: filters.value }),
);
const scene = computed(() => model.value.scene);
const spec = computed(() => chartSpecs[props.kind]);

const hidden = ref<ReadonlySet<string>>(new Set());
function toggle(key: string) {
  const next = new Set(hidden.value);
  if (next.has(key)) next.delete(key);
  else next.add(key);
  hidden.value = next;
}

const active = ref<number | null>(null);
const via = ref<'pointer' | 'keyboard' | null>(null);
const tipPos = ref<{ left: number; top: number } | null>(null);
const announce = ref('');
watch(active, (i) => emit('activeChange', i, i != null ? (scene.value.marks[i]?.tip.title ?? null) : null));
watch(() => [props.kind, props.variant], () => {
  active.value = null;
  tipPos.value = null;
});

// the plot changed width under a card: its spot is stale, so it hides until the next pointer move or key
watch(measured, () => {
  tipPos.value = null;
});

function place(x: number, y: number, anchored: boolean, below?: number) {
  const plot = plotRef.value;
  const tip = tipRef.value?.el;
  if (!plot || !tip) return;
  tipPos.value = placeChartTip({ x, y, tipW: tip.offsetWidth, tipH: tip.offsetHeight, plotW: Math.max(plot.clientWidth, scene.value.w), plotH: plot.clientHeight, anchored, below });
}
function showMark(index: number, how: 'pointer' | 'keyboard', e?: PointerEvent) {
  active.value = index;
  via.value = how;
  const plot = plotRef.value;
  if (how === 'pointer' && e && plot) {
    const r = plot.getBoundingClientRect();
    requestAnimationFrame(() => place(e.clientX - r.left + plot.scrollLeft, e.clientY - r.top, false));
  } else {
    const mk = scene.value.marks[index]!;
    const b = markBounds(mk);
    if (plot && scene.value.w > plot.clientWidth) {
      // keep the focused mark in view in a chart that scrolls
      if (b.x < plot.scrollLeft + 8) plot.scrollLeft = Math.max(0, b.x - 16);
      else if (b.x + b.w > plot.scrollLeft + plot.clientWidth - 8) plot.scrollLeft = b.x + b.w - plot.clientWidth + 16;
    }
    requestAnimationFrame(() => place(b.x + b.w / 2, b.y, true, b.y + b.h));
    announce.value = describeMark(mk);
  }
}
function clearMark() {
  active.value = null;
  via.value = null;
}
let refocus: string | null = null;
function foldMark(index: number) {
  const key = scene.value.marks[index]?.toggle;
  if (key == null) return;
  refocus = key;
  const next = new Set(folded.value);
  if (next.has(key)) next.delete(key);
  else next.add(key);
  folded.value = next;
}
// after a fold the chart is redrawn: keep the folded mark active and say what happened
watch(scene, (sc) => {
  const key = refocus;
  if (key == null) return;
  refocus = null;
  const i = sc.marks.findIndex((m) => m.toggle === key);
  if (i < 0) return;
  showMark(i, 'keyboard');
  announce.value = `${sc.marks[i]!.tip.title} ${folded.value.has(key) ? 'folded' : 'unfolded'}`;
});
function onMove(e: PointerEvent) {
  if (scene.value.pick) return;
  const r = plotRef.value?.getBoundingClientRect();
  if (r && via.value === 'pointer') place(e.clientX - r.left + (plotRef.value?.scrollLeft ?? 0), e.clientY - r.top, false);
}
function onPlotMove(e: PointerEvent) {
  const pick = scene.value.pick;
  if (!pick) return;
  const r = plotRef.value?.getBoundingClientRect();
  if (!r) return;
  const sx = plotRef.value?.scrollLeft ?? 0;
  const i = pick(e.clientX - r.left + sx, e.clientY - r.top, hidden.value);
  if (i < 0) clearMark();
  else if (i !== active.value || via.value !== 'pointer') showMark(i, 'pointer', e);
  else place(e.clientX - r.left + sx, e.clientY - r.top, false);
}
function onKeyDown(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    clearMark();
    return;
  }
  const sc = scene.value;
  if ((e.key === 'Enter' || e.key === ' ') && active.value != null && sc.marks[active.value]?.toggle != null) {
    e.preventDefault();
    foldMark(active.value);
    return;
  }
  if (active.value == null && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.key) && sc.start != null) {
    e.preventDefault();
    showMark(sc.start, 'keyboard');
    return;
  }
  const own = sc.nav && active.value != null ? sc.nav(e.key, active.value) : null;
  const next = own != null
    ? own
    : sc.columns
      ? nextGridCell(e.key, active.value ?? 0, sc.columns, sc.marks.length, e.ctrlKey)
      : nextChartIndex(e.key, active.value ?? -1, sc.marks.length);
  if (next == null) return;
  e.preventDefault();
  showMark(active.value == null && (e.key === 'ArrowRight' || e.key === 'ArrowDown') ? 0 : next, 'keyboard');
}

const brush = computed(() => scene.value.brush);
function brushPoint(e: PointerEvent) {
  const r = plotRef.value?.getBoundingClientRect();
  return r ? { px: e.clientX - r.left, py: e.clientY - r.top } : null;
}
function onBrushDown(e: PointerEvent) {
  const br = brush.value;
  const pt = brushPoint(e);
  const grab = br && pt && brushGrab(br, pt.px, pt.py);
  if (!br || !grab) return;
  e.preventDefault();
  (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
  drag = grab;
  win.value = brushPress(br, grab);
}
function onBrushMove(e: PointerEvent) {
  e.stopPropagation();
  const br = brush.value;
  const pt = brushPoint(e);
  if (br && pt && drag) win.value = brushDrag(br, drag, pt.px);
}
function onBrushKey(e: KeyboardEvent) {
  const br = brush.value;
  if (!br || e.key === 'Escape') return;
  const next = brushKey(br, e.key, e.shiftKey);
  e.stopPropagation();
  if (next) {
    e.preventDefault();
    win.value = next;
  }
}

// brushing: drag on an axis to keep a range
let brushFrom: number | null = null;
function onBrush(axis: string, y: number, phase: 'start' | 'move' | 'end') {
  const a = scene.value.filter?.axes.find((o) => o.id === axis);
  if (!a) return;
  const f = Math.max(0, Math.min(1, (a.bottom - y) / (a.bottom - a.top)));
  if (phase === 'start') {
    brushFrom = f;
    clearMark();
  } else if (brushFrom != null) {
    const from = brushFrom;
    if (phase === 'end') {
      brushFrom = null;
      if (Math.abs(f - from) * (a.bottom - a.top) < 4) {
        const { [axis]: _gone, ...rest } = filters.value;
        filters.value = rest;
      }
    } else filters.value = { ...filters.value, [axis]: [Math.min(from, f), Math.max(from, f)] };
  }
}

// charts wider than their container start where the first mark is
const wide = computed(() => scene.value.w > (measured.value ?? w.value) + 1);
let scrolled = false;
watch([wide, scene], () => {
  const el = plotRef.value;
  const st = scene.value.start;
  if (!wide.value || !el || scrolled || st == null) return;
  scrolled = true;
  const b = markBounds(scene.value.marks[st]!);
  el.scrollLeft = Math.max(0, b.x + b.w - el.clientWidth + 16);
}, { flush: 'post', immediate: true });

const name = computed(() => (attrs['aria-label'] as string | undefined) ?? `${spec.value.name}. ${model.value.summary}`);
const tableId = `${uid}-table`;
const activeTip = computed(() => (active.value != null ? scene.value.marks[active.value]?.tip : undefined));
const accentClass = computed(() => {
  const a = props.accent ?? model.value.accent;
  return { blue: styles.accentBlue, purple: styles.accentPurple, orange: styles.accentOrange, green: styles.accentGreen, red: styles.accentRed }[a];
});
const rootAttrs = computed(() => {
  const { 'aria-label': _l, ...rest } = attrs;
  return rest;
});
</script>

<template>
  <figure :class="[styles.root, accentClass]" v-bind="rootAttrs">
    <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -- the data layer is one tab stop that the arrow keys walk (APG) -->
    <div
      ref="plotRef"
      :class="[styles.plot, wide && styles.plotWide, motion === 'pre' && styles.pre, motion === 'anim' && styles.anim]"
      role="application"
      aria-roledescription="chart"
      tabindex="0"
      :aria-label="`${name} Use the arrow keys to move between values.`"
      :aria-describedby="tableId"
      @keydown="onKeyDown"
      @blur="clearMark"
      @pointerleave="clearMark"
      @pointermove="onPlotMove"
    >
      <ChartSceneView :scene="scene" :active="active" :hidden="hidden" @mark-enter="(i, e) => showMark(i, 'pointer', e)" @mark-move="onMove" @mark-click="foldMark" @brush="onBrush" />
      <div
        v-if="brush"
        role="slider"
        tabindex="0"
        :class="styles.brushBar"
        :style="{ left: `${brush.x0}px`, top: `${brush.y0 - 6}px`, width: `${brush.x1 - brush.x0}px`, height: `${brush.y1 - brush.y0 + 12}px` }"
        aria-label="Visible window on the overview. Left and right arrows move it, up and down arrows zoom."
        aria-orientation="horizontal"
        :aria-valuemin="0"
        :aria-valuemax="brush.n"
        :aria-valuenow="Math.round(brush.a)"
        :aria-valuetext="brush.text"
        @pointerdown="onBrushDown"
        @pointermove="onBrushMove"
        @pointerup="drag = null"
        @pointercancel="drag = null"
        @dblclick="win = null"
        @keydown="onBrushKey"
      />
      <ChartValueCard ref="tipRef" :tip="activeTip" :pos="tipPos" />
      <VisuallyHidden as="p" live>{{ announce }}</VisuallyHidden>
    </div>
    <p v-if="scene.caption" :class="styles.caption">{{ scene.caption }}</p>
    <ChartLegend v-if="legend && model.legend.length > 0" :entries="model.legend" :hidden="hidden" @toggle="toggle" />
    <div v-if="scene.filter" :class="styles.filterBar">
      <span role="status" aria-live="polite">{{ scene.filter.status }}</span>
      <FlatButton v-if="scene.filter.active" variant="secondary" intent="neutral" size="3xs" pill :left-icon="false" :right-icon="false" :label="scene.filter.clear" @click="filters = {}" />
    </div>
    <ChartDataTable :id="tableId" :caption="model.table.caption" :headers="model.table.columns" :rows="model.table.rows" />
  </figure>
</template>
