<script setup lang="ts" generic="K extends ChartKind">
import { computed, getCurrentInstance, onBeforeUnmount, onMounted, ref, useAttrs, useId, watch } from 'vue';
import {
  buildChart,
  chartConstants,
  chartSpecs,
  describeMark,
  markBounds,
  enDataDateRangeFilter,
  type ChartData,
  type ChartFilters,
  type ChartKind,
  prefersReducedMotion,
} from '@orvain/utils';
import ChartDataTable from '../../internal/ChartDataTable.vue';
import { useChartInteraction } from '../../internal/useChartInteraction';
import { useMessages } from '../../internal/useMessages';
import { cssLengthPx } from '../../internal/cssLength';
import FlatButton from '../FlatButton/FlatButton.vue';
import { clsx } from 'clsx';
import Slider from '../Slider/Slider.vue';
import VisuallyHidden from '../VisuallyHidden/VisuallyHidden.vue';
import ChartLegend from './ChartLegend.vue';
import ChartSceneView from './ChartSceneView.vue';
import ChartState from './ChartState.vue';
import ChartValueCard, { type ChartTipAnchor } from './ChartValueCard.vue';
import type { ChartProps } from './types';
import styles from '@orvain/styles/components/Chart/Chart.module.css';

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<ChartProps<K>>(), { legend: true, state: 'ready' });
const emit = defineEmits<{ activeChange: [index: number | null, title: string | null]; retry: [] }>();
const inst = getCurrentInstance();
// The retry button shows only when the parent listens (read on every render, so a listener added later counts).
const canRetry = () => !!inst?.vnode.props?.onRetry;
const t = useMessages(enDataDateRangeFilter);
const attrs = useAttrs();

const DEFAULT_WIDTH = chartConstants.CHART_SIZE.defaultWidth;
const uid = `chart-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
const plotRef = ref<HTMLDivElement | null>(null);
const measured = ref<number | null>(null);
const w = computed(() => props.width ?? measured.value ?? DEFAULT_WIDTH);
// a CSS length (a layout token) is read in px where the chart sits, once mounted
const heightPx = ref<number | undefined>(undefined);
const readHeight = () => {
  if (typeof props.height === 'string') heightPx.value = cssLengthPx(plotRef.value, props.height);
};
onMounted(readHeight);
watch(() => props.height, readHeight);
const h = computed(() => (typeof props.height === 'string' ? heightPx.value : props.height));

let ro: ResizeObserver | undefined;
let raf = 0;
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
  // draw-in only when on screen at mount; otherwise drawn at rest (never hidden waiting for a scroll)
  if (prefersReducedMotion()) return;
  const r = el.getBoundingClientRect();
  if (r.height <= 0 || r.bottom <= 0 || r.top >= window.innerHeight) return;
  motion.value = 'pre';
  raf = requestAnimationFrame(() => {
    motion.value = 'anim';
  });
});
onBeforeUnmount(() => {
  ro?.disconnect();
  cancelAnimationFrame(raf);
});

// brush charts: the window the reader chose (null: the chart's own)
const win = ref<readonly [number, number] | null>(null);

// ranges kept on brushable axes
const filters = ref<ChartFilters>({});
const folded = ref<ReadonlySet<string>>(new Set());
const model = computed(() =>
  buildChart(props.kind, { uid, width: w.value, height: h.value, variant: props.variant, folded: folded.value, data: props.data as ChartData<K> | undefined, summary: props.summary, window: win.value ?? undefined, filters: filters.value }),
);
const scene = computed(() => model.value.scene);
const spec = computed(() => chartSpecs[props.kind]);

// one controller for hover, keyboard and the legend's hidden series
const announce = ref('');
const tipAt = ref<ChartTipAnchor | null>(null);
const ctl = useChartInteraction({
  count: () => scene.value.marks.length,
  columns: () => scene.value.columns,
  virtual: true,
  nav: () => scene.value.nav,
  start: () => scene.value.start,
  onActivate: (index) => foldMark(index),
  onNavigate: (index) => showMark(index, 'keyboard'),
});
const { active, via, hidden, show, clear: clearMark } = ctl;
const toggle = ctl.toggleSeries;
const activeTitle = computed(() => (active.value != null ? (scene.value.marks[active.value]?.tip.title ?? null) : null));
watch([active, activeTitle], ([i, title]) => emit('activeChange', i, title));
// another chart or variant: nothing is focused any more
watch(() => [props.kind, props.variant], () => {
  clearMark();
  tipAt.value = null;
});

// the plot changed width under a card: its spot is stale, so it hides until the next pointer move or key
watch(measured, () => {
  tipAt.value = null;
});

function showMark(index: number, how: 'pointer' | 'keyboard', e?: PointerEvent) {
  show(index, how);
  const plot = plotRef.value;
  if (how === 'pointer' && e && plot) {
    const r = plot.getBoundingClientRect();
    tipAt.value = { x: e.clientX - r.left + plot.scrollLeft, y: e.clientY - r.top, w: 0, h: 0, mark: false };
  } else {
    const mk = scene.value.marks[index]!;
    const b = markBounds(mk);
    if (plot && scene.value.w > plot.clientWidth) {
      // keep the focused mark in view in a chart that scrolls
      if (b.x < plot.scrollLeft + 8) plot.scrollLeft = Math.max(0, b.x - 16);
      else if (b.x + b.w > plot.scrollLeft + plot.clientWidth - 8) plot.scrollLeft = b.x + b.w - plot.clientWidth + 16;
    }
    tipAt.value = { x: b.x, y: b.y, w: b.w, h: b.h, mark: true };
    announce.value = describeMark(mk);
  }
}
let refocus: string | null = null;
function foldMark(index: number): boolean {
  const key = scene.value.marks[index]?.toggle;
  if (key == null) return false;
  refocus = key;
  const next = new Set(folded.value);
  if (next.has(key)) next.delete(key);
  else next.add(key);
  folded.value = next;
  return true;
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
function pointAt(e: PointerEvent) {
  const plot = plotRef.value;
  const r = plot?.getBoundingClientRect();
  return plot && r ? { x: e.clientX - r.left + plot.scrollLeft, y: e.clientY - r.top } : null;
}
function onMove(e: PointerEvent) {
  if (scene.value.pick) return;
  const at = pointAt(e);
  if (at && via.value === 'pointer') tipAt.value = { ...at, w: 0, h: 0, mark: false };
}
function onPlotMove(e: PointerEvent) {
  const pick = scene.value.pick;
  if (!pick) return;
  const at = pointAt(e);
  if (!at) return;
  const i = pick(at.x, at.y, hidden.value);
  if (i < 0) clearMark();
  else if (i !== active.value || via.value !== 'pointer') showMark(i, 'pointer', e);
  else tipAt.value = { ...at, w: 0, h: 0, mark: false };
}

// the overview strip: a DS Slider (brush look); its cells are `step` items wide, the window is [a, b) items
const brush = computed(() => scene.value.brush);
const cell = computed(() => Math.max(1, brush.value?.step ?? 1));
const brushCells = computed(() => (brush.value ? Math.max(1, Math.round(brush.value.n / cell.value)) : 1));
const brushValue = computed<[number, number]>(() => {
  const br = brush.value;
  if (!br) return [0, 0];
  const lo = Math.round(br.a / cell.value);
  return [lo, Math.max(lo, Math.round(br.b / cell.value) - 1)];
});
function setBrushCells([lo, hi]: readonly [number, number]) {
  const br = brush.value;
  if (br) win.value = [Math.min(br.n, lo * cell.value), Math.min(br.n, (hi + 1) * cell.value)];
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
// the same ranges from the keyboard: a range slider under each axis
function setAxisRange(axis: string, [lo, hi]: readonly [number, number]) {
  if (lo <= 0 && hi >= 100) {
    const { [axis]: _gone, ...rest } = filters.value;
    filters.value = rest;
  } else filters.value = { ...filters.value, [axis]: [lo / 100, hi / 100] };
}
// An axis's kept range as 0-100 slider values (the whole axis when none).
const axisRange = (axis: string): [number, number] => {
  const r = filters.value[axis];
  const pct = (v: number | undefined, whole: number) => (v != null && Number.isFinite(v) ? Math.round(Math.max(0, Math.min(1, v)) * 100) : whole);
  return [pct(r?.[0], 0), pct(r?.[1], 100)];
};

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
  <figure :class="[styles.root, accentClass]" v-bind="state === 'ready' ? rootAttrs : { ...rootAttrs, 'aria-label': name }">
    <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -- the data layer is one tab stop that the arrow keys walk (APG) -->
    <div
      ref="plotRef"
      :class="[styles.plot, state === 'ready' && wide && styles.plotWide, state === 'ready' && motion === 'pre' && styles.pre, state === 'ready' && motion === 'anim' && styles.anim]"
      :data-via="state === 'ready' ? (via ?? undefined) : undefined"
      :role="state === 'ready' ? 'application' : undefined"
      :aria-roledescription="state === 'ready' ? 'chart' : undefined"
      :tabindex="state === 'ready' ? 0 : undefined"
      :aria-label="state === 'ready' ? `${name} Use the arrow keys to move between values.` : undefined"
      :aria-describedby="state === 'ready' ? tableId : undefined"
      @keydown="state === 'ready' && ctl.onKeydown($event)"
      @blur="clearMark"
      @pointerleave="clearMark"
      @pointermove="state === 'ready' && onPlotMove($event)"
    >
      <ChartState v-if="state !== 'ready'" :state="state" :kind="kind" :name="spec.name" :height="scene.h" :style="width != null ? { inlineSize: `${width}px`, maxInlineSize: '100%' } : undefined" :empty-title="emptyTitle" :empty-text="emptyText" :error-title="errorTitle" :error-text="errorText" :retry="canRetry()" @retry="emit('retry')" />
      <template v-else>
        <ChartSceneView :scene="scene" :active="active" :hidden="hidden" @mark-enter="(i, e) => showMark(i, 'pointer', e)" @mark-move="onMove" @mark-click="foldMark" @brush="onBrush" />
        <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -- a double press resets the window; the slider inside is the keyboard control -->
        <div
          v-if="brush"
          :class="styles.brushBar"
          :style="{ '--chart-brush-x': `${brush.x0}px`, '--chart-brush-y': `${brush.y0 - chartConstants.CHART_SIZE.brushNudge}px`, '--chart-brush-w': `${brush.x1 - brush.x0}px`, '--chart-brush-h': `${brush.y1 - brush.y0 + chartConstants.CHART_SIZE.brushNudge * 2}px` }"
          @dblclick="win = null"
          @pointermove.stop
          @keydown="(e: KeyboardEvent) => e.key !== 'Escape' && e.stopPropagation()"
        >
          <Slider
            look="brush"
            draw
            band
            :min="0"
            :max="brushCells - 1"
            :step="1"
            :min-distance="Math.max(0, Math.round(brush.min / cell) - 1)"
            :model-value="brushValue"
            :aria-label="brush.text"
            :lower-aria-label="t('data.dateRangeFilter.start')"
            :upper-aria-label="t('data.dateRangeFilter.end')"
            :format-thumb-value="() => brush!.text"
            @value-change="setBrushCells"
          />
        </div>
        <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -- keeps the slider's pointer and keys off the plot; the slider inside is the control -->
        <div
          v-for="(a, i) in scene.filter?.axes ?? []"
          :key="a.id"
          :class="clsx(styles.axisRange, axisRange(a.id)[0] <= 0 && axisRange(a.id)[1] >= 100 && styles.axisRangeFull)"
          :style="{ '--chart-range-x': `${a.x}px`, '--chart-range-y': `${a.top}px`, '--chart-range-h': `${a.bottom - a.top}px` }"
          @pointermove.stop
          @keydown="(e: KeyboardEvent) => e.key !== 'Escape' && e.stopPropagation()"
        >
          <Slider
            look="thin"
            orientation="vertical"
            :min="0"
            :max="100"
            :step="5"
            :show-value="false"
            :model-value="axisRange(a.id)"
            :lower-aria-label="`${i + 1} ${t('data.dateRangeFilter.start')}`"
            :upper-aria-label="`${i + 1} ${t('data.dateRangeFilter.end')}`"
            @value-change="(r: [number, number]) => setAxisRange(a.id, r)"
          />
        </div>
        <ChartValueCard :tip="activeTip" :at="tipAt" :plot="plotRef" />
        <VisuallyHidden as="p" live>{{ announce }}</VisuallyHidden>
      </template>
    </div>
    <template v-if="state === 'ready'">
      <p v-if="scene.caption" :class="styles.caption">{{ scene.caption }}</p>
      <ChartLegend v-if="legend && model.legend.length > 0" :entries="model.legend" :hidden="hidden" @toggle="toggle" />
      <div v-if="scene.filter" :class="styles.filterBar">
        <span role="status" aria-live="polite">{{ scene.filter.status }}</span>
        <FlatButton v-if="scene.filter.active" variant="secondary" intent="neutral" size="3xs" pill :left-icon="false" :right-icon="false" :label="scene.filter.clear" @click="filters = {}" />
      </div>
      <ChartDataTable :id="tableId" :caption="model.table.caption" :headers="model.table.columns" :rows="model.table.rows" />
    </template>
  </figure>
</template>
