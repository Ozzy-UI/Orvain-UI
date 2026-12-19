<script setup lang="ts">
/**
 * Waveform — bars from the real audio. In `scroll` it slides under a fixed
 * ink playhead with the chapters marked along it, and a drag scrubs; in
 * `compact` it fills its line at chat size and a press or a drag seeks. The
 * bars take `--waveform-ink` (default: the ink colour) for what has played.
 */
import { computed, getCurrentInstance, onBeforeUnmount, onMounted, ref, watch, type ComponentPublicInstance } from 'vue';
import { enGeneralMedia, formatMediaTime, mediaChapterAt, mediaWaveBars, type MediaChapter } from '@orvain/utils';
import { useMessages } from '../../internal/useMessages';
import { floatingClass, useFloating } from '../../internal/useFloating';
import { useIsClient } from '../../internal/useIsClient';
import ChapterMarker from '../ChapterMarker/ChapterMarker.vue';
import ChartState from '../Chart/ChartState.vue';
import Text from '../Text/Text.vue';
import TimeLabel from '../TimeLabel/TimeLabel.vue';
import Tooltip from '../Tooltip/Tooltip.vue';
import { useSeekable } from '../useSeekable';
import styles from '@orvain/styles/components/Waveform/Waveform.module.css';

/** `scroll`: the wave slides under a fixed playhead (a player). `compact`: a chat-size wave that fills its line. */
export type WaveformLayout = 'scroll' | 'compact' | 'live';

/** `scroll`: bars per second of audio (one bar every `--wave-pitch`, which the CSS sets from the spacing tokens). */
const PER_SECOND = 13 / 3;

export interface WaveformProps {
  /** Loudness, 0 to 1, evenly spread over the duration (any length). Not used by `live`. */
  peaks?: readonly number[];
  /** Length, in seconds. Not used by `live`. */
  duration?: number;
  /** Where playback is, in seconds. Not used by `live`. */
  time?: number;
  /** `live`: the levels so far, 0 to 1, oldest first; append one as the recorder hears it. */
  levels?: readonly number[];
  /** `scroll`: chapters marked along the wave and named on the playhead while scrubbing. */
  chapters?: MediaChapter[];
  /** Default `scroll`. `live`: a recording; the bars of `levels` come in from the right as levels are added. */
  layout?: WaveformLayout;
  /** `compact`: how many bars. Default 30. `live`: how many of the newest levels are drawn. Default 80. */
  bars?: number;
  /** `scroll`: dragging (controlled, or forced for docs); the playhead names the chapter. */
  scrubbing?: boolean;
  /** Accessible name. Default "Seek". */
  label?: string;
  /** `ready` (default), or `loading`, `empty` and `error`: the shared one-line state in the wave's place, same height. */
  state?: 'ready' | 'loading' | 'empty' | 'error';
}

const props = withDefaults(defineProps<WaveformProps>(), {
  peaks: () => [],
  duration: 0,
  time: 0,
  levels: () => [],
  chapters: () => [],
  layout: 'scroll',
  bars: undefined,
  scrubbing: undefined,
  label: undefined,
  state: 'ready',
});
const emit = defineEmits<{
  /** Seek: a drag (`scroll`), a press (`compact`) or the arrow keys. */
  (e: 'seek', time: number): void;
  /** `scroll`: a drag starts or ends (pause while it runs, resume after). */
  (e: 'update:scrubbing', scrubbing: boolean): void;
  (e: 'scrubbingChange', scrubbing: boolean): void;
  /** A listener shows Retry in the `error` and `empty` states. */
  (e: 'retry'): void;
}>();
const instance = getCurrentInstance();

const t = useMessages(enGeneralMedia);
const client = useIsClient();
const d = computed(() => Math.max(0, props.duration));
const scroll = computed(() => props.layout === 'scroll');
const live = computed(() => props.layout === 'live');
// `compact`: how many bars fit with a gap of at least one bar's width between them; fewer bars when the line is narrow.
const fit = ref<number | null>(null);
const wave = computed(() =>
  scroll.value ? mediaWaveBars(props.peaks, d.value, { perSecond: PER_SECOND }) : live.value ? [] : mediaWaveBars(props.peaks, d.value, { count: Math.min(props.bars ?? 30, fit.value ?? Infinity), floor: 0.2 }),
);
// `live`: the newest levels, keyed by their place in the whole recording so only the new bar mounts.
const liveFrom = computed(() => Math.max(0, props.levels.length - (props.bars ?? 80)));
const liveBars = computed(() => props.levels.slice(liveFrom.value).map((h, j) => ({ k: liveFrom.value + j, h: Math.max(0.12, Math.min(1, h)).toFixed(3) })));
const dragState = ref(false);
let drag: { x: number; t: number } | null = null;
const dragging = computed(() => props.scrubbing ?? dragState.value);
const clampT = (v: number) => Math.min(d.value, Math.max(0, v));
const now = computed(() => mediaChapterAt(props.chapters, props.time));
const chapter = computed(() => props.chapters[now.value]);
const played = computed(() => (d.value > 0 ? Math.floor((props.time / d.value) * wave.value.length + 1e-6) : 0));
const valueText = computed(() =>
  chapter.value
    ? t('general.media.timeIn', { time: formatMediaTime(props.time), duration: formatMediaTime(d.value), chapter: chapter.value.label })
    : t('general.media.timeOf', { time: formatMediaTime(props.time), duration: formatMediaTime(d.value) }),
);

// Slider semantics (role, ARIA, keys) for both layouts; `compact` also takes its pointer handling.
const seekable = useSeekable({
  value: () => clampT(props.time),
  max: () => d.value,
  step: 5,
  onSeek: (v) => emit('seek', v),
  valueText: () => valueText.value,
  disabled: () => live.value,
});
const setRoot = (el: unknown) => {
  seekable.el.value = el as HTMLElement | null;
};
let ro: ResizeObserver | undefined;
const readFit = () => {
  const el = seekable.el.value;
  const bar = el?.querySelector('i')?.getBoundingClientRect().width ?? 0;
  if (el && bar > 0 && el.clientWidth > 0) fit.value = Math.max(4, Math.floor(el.clientWidth / (bar * 2)));
};
const observe = () => {
  ro?.disconnect();
  const el = seekable.el.value;
  if (props.layout !== 'compact' || !el || typeof ResizeObserver === 'undefined') return;
  readFit();
  ro = new ResizeObserver(readFit);
  ro.observe(el);
};
onMounted(observe);
watch(() => [props.layout, props.state, props.peaks.length], () => void Promise.resolve().then(observe));
onBeforeUnmount(() => ro?.disconnect());
const trackRef = ref<HTMLDivElement | null>(null);
const lineRef = ref<HTMLSpanElement | null>(null);
const tipRef = ref<ComponentPublicInstance | null>(null);

const setDragging = (on: boolean) => {
  dragState.value = on;
  emit('update:scrubbing', on);
  emit('scrubbingChange', on);
};
/** `scroll`: the wave slides, so a drag moves time by the distance (the wave's own width per second, measured, not copied). */
const secondsPerPixel = () => {
  const w = trackRef.value?.getBoundingClientRect().width ?? 0;
  return w && d.value ? d.value / w : 0;
};
const scrollPointer = {
  onPointerdown: (e: PointerEvent) => {
    drag = { x: e.clientX, t: props.time };
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    setDragging(true);
  },
  onPointermove: (e: PointerEvent) => {
    if (!drag) return;
    emit('seek', clampT(drag.t - (e.clientX - drag.x) * secondsPerPixel()));
  },
  onPointerup: () => endScroll(),
  onPointercancel: () => endScroll(),
};
function endScroll() {
  if (!drag) return;
  drag = null;
  setDragging(false);
}
const rootAttrs = computed(() => ({ ...seekable.props.value, ...(scroll.value ? scrollPointer : {}) }));

// The playhead's pill is a DS Tooltip held open over the line, placed by useFloating.
const { layout: tip } = useFloating({
  open: () => client.value && scroll.value && d.value > 0,
  anchor: () => lineRef.value,
  floating: () => tipRef.value,
  options: () => ({ side: 'top', align: 'center', offset: 4 }),
});
</script>

<template>
  <div v-if="state !== 'ready'" :data-layout="layout" :data-state="state" :class="styles.stateBox">
    <ChartState :class="[styles.state, state !== 'loading' && styles.stateTall]" :dense="state === 'loading'" tile :state="state" family="line" illustration="files-filled-floor" :name="label" :retry="!!instance?.vnode.props?.onRetry" @retry="emit('retry')" />
  </div>
  <div v-else-if="live" aria-hidden="true" :data-layout="layout" :class="styles.root">
    <i v-for="b in liveBars" :key="b.k" :class="styles.bar" data-on="" :style="{ '--h': b.h }" />
  </div>
  <div
    v-else
    :ref="setRoot"
    :aria-label="label ?? t('general.media.seek')"
    v-bind="rootAttrs"
    :data-layout="layout"
    :data-scrubbing="dragging ? '' : undefined"
    :class="styles.root"
  >
    <template v-if="scroll">
      <div ref="trackRef" :class="styles.track" :style="{ '--t': clampT(time).toFixed(2), '--d': d, '--bps': PER_SECOND.toFixed(3) }" aria-hidden="true">
        <i v-for="(b, j) in wave" :key="j" :class="styles.bar" :data-on="b.t <= time ? '' : undefined" :style="{ '--bt': b.t.toFixed(3), '--h': b.h.toFixed(3) }" />
        <span v-for="(c, i) in chapters" :key="c.key" :class="styles.mark" :style="{ '--bt': c.start }">
          <ChapterMarker :number="i + 1" :label="c.label" :current="i === now" />
        </span>
      </div>
      <div :class="styles.head" aria-hidden="true">
        <span ref="lineRef" :class="styles.line" />
      </div>
      <Teleport v-if="client && d > 0" to="body">
        <Tooltip ref="tipRef" :placement="tip?.side === 'bottom' ? 'top-center' : 'bottom-center'" :class="[floatingClass, styles.tip]" aria-hidden="true">
          <span :class="styles.pill">
            <TimeLabel :value="time" size="xs" on-media />
            <Text v-if="dragging && chapter" :key="chapter.key" as="span" :size="12" tone="inherit" :class="styles.where">{{ chapter.label }}</Text>
          </span>
        </Tooltip>
      </Teleport>
    </template>
    <template v-else>
      <i v-for="(b, j) in wave" :key="j" :class="styles.bar" aria-hidden="true" :data-on="j < played ? '' : undefined" :style="{ '--h': b.h.toFixed(3) }" />
    </template>
  </div>
</template>
