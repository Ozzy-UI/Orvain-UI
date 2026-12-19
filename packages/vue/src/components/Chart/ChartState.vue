<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount, ref } from 'vue';
import { clsx } from 'clsx';
import { chartConstants, enCommon, enDataMetricParts, type ChartKind } from '@orvain/utils';
import type { IllustrationName } from '@orvain/assets';
import { cssLength } from '../../internal/cssLength';
import { useMessages } from '../../internal/useMessages';
import EmptyState from '../blocks/state/EmptyState/EmptyState.vue';
import ErrorState from '../blocks/state/ErrorState/ErrorState.vue';
import { STATE_PRESETS } from '../blocks/state/EmptyState/statePresets';
import Illustration from '../Illustration/Illustration.vue';
import RetryPill from '../blocks/state/RetryPill/RetryPill.vue';
import Skeleton from '../Skeleton/Skeleton.vue';
import VisuallyHidden from '../VisuallyHidden/VisuallyHidden.vue';
import styles from '@orvain/styles/components/Chart/ChartState.module.css';

/** The skeleton families: every chart, metric and frame shows one of these before it has data (the chart's own kind: columns, rows, line, ring, table; `block` is one soft block, `thin` one thin line, `ticks` one row of tick bars). */
export type ChartStateFamily = 'bars' | 'hbars' | 'line' | 'brush' | 'block' | 'thin' | 'ticks' | 'radial' | 'table' | 'tiles' | 'rows' | 'lines' | 'media' | 'panel';
type Family = ChartStateFamily;

const RADIAL = new Set<string>(['pie', 'gauge', 'radial-bar', 'activity-rings', 'sunburst', 'polar-area', 'radar', 'tick-ring']);
const LINE = new Set<string>(['line', 'area', 'stream', 'forecast', 'combo', 'scatter', 'bubble', 'slope', 'bump', 'candle', 'parallel']);
const HBARS = new Set<string>(['horizontal-bar', 'lollipop', 'range-bar', 'ranked-bars', 'diverging-bar', 'dumbbell', 'dot-plot', 'bullet', 'timeline', 'net-bars', 'uptime']);
const BLOCK = new Set<string>(['network', 'tree', 'sankey', 'treemap', 'choropleth', 'bubble-map', 'flow-map', 'chord']);
const TABLE = new Set<string>(['heatmap', 'correlation']);
const TICKS = new Set<string>(['slot-meter', 'slot-ticks']);

const BARS = [46, 72, 58, 88, 64, 40, 78, 52];
const HBAR_ROWS = [78, 56, 92, 44, 68, 36];
const TICK_BARS = Array.from({ length: 48 }, (_, i) => (i % 6 === 0 ? 100 : 62));
/** The tile grid map's tiles (column, row): the skeleton keeps the map's own shape. */
const TILE_CELLS: ReadonlyArray<readonly [number, number]> = [[0,0],[10,0],[5,1],[9,1],[10,1],[0,2],[1,2],[2,2],[3,2],[4,2],[5,2],[6,2],[8,2],[9,2],[0,3],[1,3],[2,3],[3,3],[4,3],[5,3],[6,3],[7,3],[8,3],[9,3],[10,3],[0,4],[1,4],[2,4],[3,4],[4,4],[5,4],[6,4],[7,4],[8,4],[9,4],[1,5],[2,5],[3,5],[4,5],[5,5],[6,5],[7,5],[8,5],[3,6],[4,6],[5,6],[6,6],[7,6],[0,7],[3,7],[8,7]];
const TILE_RADIUS = 'calc(var(--orvain-border-radius-md) * 1px)';
const TABLE_ROWS = [0, 1, 2, 3, 4];
const TABLE_COLS = [0, 1, 2, 3];
const ROWS: ReadonlyArray<readonly [number, number]> = [[62, 38], [54, 30], [70, 44], [48, 26], [66, 40], [58, 34]];
const LINES = [72, 48, 86, 60, 38, 74, 54, 66, 72, 48, 86, 60];
const SP5 = 'calc(var(--orvain-global-spacing-5) * 1px)';
const SP8 = 'calc(var(--orvain-global-spacing-8) * 1px)';
const TRAY = 'calc(var(--orvain-border-radius-lg) * 1px)';
const PILL = 'calc(var(--orvain-border-radius-full) * 1px)';

const props = withDefaults(defineProps<{
  state: 'loading' | 'empty' | 'error';
  /** The chart's kind: picks the skeleton's family. Omit it and pass `family`. */
  kind?: ChartKind | undefined;
  /** The skeleton's family (default: from `kind`, else `bars`). */
  family?: ChartStateFamily | undefined;
  /** The chart's name, read while loading ("Loading Vertical bar"); plain "Loading" without it. */
  name?: string | undefined;
  /** The plot's height: px as a number, or a CSS length (a layout token such as `var(--orvain-chart-layout-state-height-md)`). The state keeps it, so nothing jumps. Omit it when the parent sizes the state. */
  height?: number | string | undefined;
  /** Keeps the compact picture + title + pill layout even in a box narrower than 200px (a small tile). Default false. */
  tile?: boolean | undefined;
  /** One line high: no icon tile, no second line; the skeleton is one stripe (a Sparkline). It also switches on by itself when the box is too narrow for the tile. */
  dense?: boolean | undefined;
  /** The isometric picture of the empty state (default `analytics-filled-floor`); pick the block's topic (photos, location, files...). The error state always shows `something-went-wrong`. */
  illustration?: IllustrationName | undefined;
  emptyTitle?: string | undefined;
  emptyText?: string | undefined;
  errorTitle?: string | undefined;
  errorText?: string | undefined;
  /** The retry button shows when set. */
  retry?: boolean | undefined;
}>(), { dense: false, tile: false, illustration: 'analytics-filled-floor' });
const emit = defineEmits<{ retry: [] }>();
const slots = defineSlots<{ /** Replaces the retry pill (empty and error). */ actions?: () => unknown }>();

/** A box narrower than this (px) has no room for the icon tile and two lines: the state turns into one line. */
const NARROW = chartConstants.CHART_SIZE.stateNarrow;

const t = useMessages(enDataMetricParts, enCommon);
// The skeleton's shape: what the chart's family looks like before it has data.
const fam = computed<Family>(() => props.family ?? (props.kind ? (RADIAL.has(props.kind) ? 'radial' : props.kind === 'brush' ? 'brush' : LINE.has(props.kind) ? 'line' : HBARS.has(props.kind) ? 'hbars' : BLOCK.has(props.kind) ? 'block' : TABLE.has(props.kind) ? 'table' : props.kind === 'tile-grid' ? 'tiles' : TICKS.has(props.kind) ? 'ticks' : props.kind === 'slot-line' ? 'thin' : 'bars') : 'bars'));
const box = computed(() => ({ ...(props.height != null ? { '--chart-state-h': cssLength(props.height) } : null) }));
const root = ref<HTMLElement | null>(null);
const narrow = ref(false);
let ro: ResizeObserver | undefined;
onMounted(() => {
  const el = root.value;
  if (!el || typeof ResizeObserver === 'undefined') return;
  const read = () => { narrow.value = el.clientWidth > 0 && el.clientWidth < NARROW; };
  read();
  ro = new ResizeObserver(read);
  ro.observe(el);
});
onBeforeUnmount(() => ro?.disconnect());
const line = computed(() => props.dense || (narrow.value && !props.tile));
const cls = computed(() => clsx(styles.state, line.value && styles.stateLine));
const isError = computed(() => props.state === 'error');
const title = computed(() => (isError.value ? (props.errorTitle ?? t('data.metricParts.loadFailed')) : (props.emptyTitle ?? t('data.metricParts.noData'))));
const text = computed(() => (isError.value ? props.errorText : props.emptyText));
const hasPill = computed(() => !!slots.actions || !!props.retry);
</script>

<template>
  <div v-if="state === 'loading'" ref="root" :class="clsx(cls, styles.stateLoading)" :style="box" role="status" aria-busy="true">
    <VisuallyHidden>{{ name ? t('data.metricParts.loading', { title: name }) : t('common.loading') }}</VisuallyHidden>
    <div v-if="(dense && (fam === 'line' || fam === 'brush')) || fam === 'thin'" :class="clsx(styles.skelStripe, fam === 'thin' && styles.skelThin)" aria-hidden="true"><Skeleton shape="rect" height="100%" /></div>
    <div v-else-if="fam === 'rows'" :class="styles.skelList" aria-hidden="true">
      <div v-for="(r, i) in ROWS" :key="i" :class="styles.skelListRow">
        <Skeleton shape="circle" :class="styles.skelAvatar" />
        <div :class="styles.skelListText">
          <Skeleton shape="text" :width="`${r[0]}%`" :height="12" />
          <Skeleton shape="text" :width="`${r[1]}%`" :height="12" />
        </div>
      </div>
    </div>
    <div v-else-if="fam === 'lines'" :class="styles.skelLines" aria-hidden="true">
      <div v-for="(w, i) in LINES" :key="i" :class="styles.skelLine">
        <Skeleton shape="text" :width="SP5" :height="12" />
        <Skeleton shape="text" :width="`${w}%`" :height="12" />
      </div>
    </div>
    <div v-else-if="fam === 'media'" :class="styles.skelMedia" aria-hidden="true">
      <Skeleton shape="rect" height="100%" :class="styles.skelMediaRect" />
    </div>
    <div v-else-if="fam === 'panel'" :class="styles.skelPanel" aria-hidden="true">
      <div :class="styles.skelPanelHead">
        <Skeleton shape="text" width="40%" :height="16" />
        <Skeleton shape="text" width="60%" :height="12" />
      </div>
      <Skeleton shape="text" width="100%" :height="12" />
      <Skeleton shape="text" width="92%" :height="12" />
      <Skeleton shape="text" width="70%" :height="12" />
      <Skeleton shape="rect" width="30%" :height="SP8" :radius="PILL" />
    </div>
    <div v-else-if="fam === 'block'" :class="styles.skelBlock" aria-hidden="true"><Skeleton shape="rect" height="100%" /></div>
    <div v-else-if="fam === 'ticks'" :class="styles.skelTicks" aria-hidden="true">
      <Skeleton v-for="(h, i) in TICK_BARS" :key="i" shape="rect" :height="`${h}%`" />
    </div>
    <div v-else-if="fam === 'hbars'" :class="styles.skelRows" aria-hidden="true">
      <div v-for="(w, i) in HBAR_ROWS" :key="i" :class="styles.skelRow">
        <Skeleton shape="text" width="100%" :height="12" />
        <Skeleton shape="rect" :width="`${w}%`" height="100%" />
      </div>
    </div>
    <div v-else-if="fam === 'radial'" :class="styles.skelRadial" aria-hidden="true">
      <Skeleton shape="circle" width="var(--skel-disc)" height="var(--skel-disc)" :class="styles.skelDisc" />
      <div :class="styles.skelKey">
        <Skeleton shape="text" width="60%" :height="12" />
        <Skeleton shape="text" width="45%" :height="12" />
        <Skeleton shape="text" width="52%" :height="12" />
      </div>
    </div>
    <div v-else-if="fam === 'tiles'" :class="styles.skelTiles" aria-hidden="true">
      <Skeleton v-for="[c, r] in TILE_CELLS" :key="`${c}-${r}`" shape="rect" height="100%" :radius="TILE_RADIUS" :style="{ gridColumn: c + 1, gridRow: r + 1 }" />
    </div>
    <div v-else-if="fam === 'table'" :class="styles.skelTable" aria-hidden="true">
      <div v-for="r in TABLE_ROWS" :key="r" :class="styles.skelTableRow">
        <Skeleton v-for="c in TABLE_COLS" :key="c" shape="text" width="100%" :height="12" />
      </div>
    </div>
    <div v-else-if="fam === 'brush'" :class="styles.skelBrush" aria-hidden="true">
      <div :class="styles.skelPlot">
        <div :class="styles.skelAxis">
          <Skeleton shape="text" width="100%" :height="12" />
          <Skeleton shape="text" width="100%" :height="12" />
          <Skeleton shape="text" width="100%" :height="12" />
        </div>
        <div :class="styles.skelArea"><Skeleton shape="rect" height="62%" /></div>
      </div>
      <Skeleton shape="rect" height="calc(var(--orvain-global-spacing-10) * 1px)" :radius="TRAY" />
    </div>
    <div v-else :class="styles.skelPlot" aria-hidden="true">
      <div :class="styles.skelAxis">
        <Skeleton shape="text" width="100%" :height="12" />
        <Skeleton shape="text" width="100%" :height="12" />
        <Skeleton shape="text" width="100%" :height="12" />
      </div>
      <div v-if="fam === 'line'" :class="styles.skelArea"><Skeleton shape="rect" height="62%" /></div>
      <div v-else :class="styles.skelCols">
        <Skeleton v-for="(h, i) in BARS" :key="i" shape="rect" :height="`${h}%`" />
      </div>
    </div>
  </div>
  <div v-else ref="root" :class="cls" :style="box" :role="isError ? 'alert' : undefined">
    <template v-if="line">
      <!-- one line high still carries the isometric picture, sized to the line -->
      <Illustration :name="isError ? STATE_PRESETS.error.illustration : illustration" :class="styles.stateLinePic" />
      <span :class="styles.stateLineBody">
        <span :class="styles.stateLineText">{{ title }}</span>
        <slot v-if="$slots.actions" name="actions" />
        <RetryPill v-else-if="retry" @retry="emit('retry')" />
      </span>
    </template>
    <ErrorState v-else-if="isError" compact :class="styles.stateMsg" :title="title" :description="text">
      <template v-if="hasPill" #actions>
        <slot name="actions">
          <RetryPill @retry="emit('retry')" />
        </slot>
      </template>
    </ErrorState>
    <EmptyState v-else compact :illustration="illustration" :class="styles.stateMsg" :title="title" :description="text">
      <template v-if="hasPill" #actions>
        <slot name="actions">
          <RetryPill @retry="emit('retry')" />
        </slot>
      </template>
    </EmptyState>
  </div>
</template>
