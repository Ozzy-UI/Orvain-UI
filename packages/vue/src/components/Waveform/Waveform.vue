<script setup lang="ts">
/**
 * Waveform — bars from the real audio. In `scroll` it slides under a fixed
 * ink playhead with the chapters marked along it, and a drag scrubs; in
 * `compact` it fills its line at chat size and a press seeks.
 */
import { computed, ref } from 'vue';
import { enGeneralMedia, formatMediaTime, mediaChapterAt, mediaWaveBars, type MediaChapter } from '@orvain/utils';
import { useMessages } from '../../internal/useMessages';
import kit from '@orvain/styles/internal/MediaKit.module.css';
import styles from '@orvain/styles/components/Waveform/Waveform.module.css';

/** `scroll`: the wave slides under a fixed playhead (a player). `compact`: a chat-size wave that fills its line. */
export type WaveformLayout = 'scroll' | 'compact' | 'live';

/** `scroll`: pixels per second of audio. */
const PX = 26;
/** `scroll`: bars per second (a 6px pitch). */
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
});
const emit = defineEmits<{
  /** Seek: a drag (`scroll`), a press (`compact`) or the arrow keys. */
  (e: 'seek', time: number): void;
  /** `scroll`: a drag starts or ends (pause while it runs, resume after). */
  (e: 'update:scrubbing', scrubbing: boolean): void;
  (e: 'scrubbingChange', scrubbing: boolean): void;
}>();

const t = useMessages(enGeneralMedia);
const d = computed(() => Math.max(0, props.duration));
const scroll = computed(() => props.layout === 'scroll');
const live = computed(() => props.layout === 'live');
const wave = computed(() =>
  scroll.value ? mediaWaveBars(props.peaks, d.value, { perSecond: PER_SECOND }) : live.value ? [] : mediaWaveBars(props.peaks, d.value, { count: props.bars ?? 30, floor: 0.2 }),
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

const setDragging = (on: boolean) => {
  dragState.value = on;
  emit('update:scrubbing', on);
  emit('scrubbingChange', on);
};
/** `compact`: a press seeks where it lands, and a drag keeps seeking. */
let press = false;
const seekAt = (e: PointerEvent) => {
  const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
  if (r.width) emit('seek', clampT(((e.clientX - r.left) / r.width) * d.value * 0.999));
};
const onPointerDown = (e: PointerEvent) => {
  const el = e.currentTarget as HTMLElement;
  if (scroll.value) {
    drag = { x: e.clientX, t: props.time };
    el.setPointerCapture?.(e.pointerId);
    setDragging(true);
    return;
  }
  el.setPointerCapture?.(e.pointerId);
  press = true;
  seekAt(e);
};
const onPointerMove = (e: PointerEvent) => {
  if (press) {
    seekAt(e);
    return;
  }
  if (!drag) return;
  emit('seek', clampT(drag.t - (e.clientX - drag.x) / PX));
};
const end = () => {
  press = false;
  if (!drag) return;
  drag = null;
  setDragging(false);
};
const onKeyDown = (e: KeyboardEvent) => {
  const step = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 5 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -5 : 0;
  if (!step && e.key !== 'Home' && e.key !== 'End') return;
  e.preventDefault();
  emit('seek', e.key === 'Home' ? 0 : e.key === 'End' ? d.value : clampT(props.time + step));
};
</script>

<template>
  <div v-if="live" aria-hidden="true" :data-layout="layout" :class="[kit.palette, styles.root]">
    <i v-for="b in liveBars" :key="b.k" :class="styles.bar" :style="{ '--h': b.h }" />
  </div>
  <div
    v-else
    role="slider"
    tabindex="0"
    :aria-label="label ?? t('general.media.seek')"
    aria-valuemin="0"
    :aria-valuemax="Math.round(d)"
    :aria-valuenow="Math.round(clampT(time))"
    :aria-valuetext="valueText"
    :data-layout="layout"
    :data-scrubbing="dragging ? '' : undefined"
    :class="[kit.palette, styles.root]"
    @pointerdown="onPointerDown"
    @pointermove="onPointerMove"
    @pointerup="end"
    @pointercancel="end"
    @keydown="onKeyDown"
  >
    <template v-if="scroll">
      <div :class="styles.track" :style="{ '--x': (clampT(time) * PX).toFixed(1), inlineSize: `${Math.ceil(d * PX)}px` }" aria-hidden="true">
        <i
          v-for="(b, j) in wave"
          :key="j"
          :class="styles.bar"
          :data-on="b.t <= time ? '' : undefined"
          :style="{ left: `${(b.t * PX - 1.5).toFixed(1)}px`, '--h': b.h.toFixed(3) }"
        />
        <span v-for="(c, i) in chapters" :key="c.key" :class="styles.mark" :data-on="i === now ? '' : undefined" :style="{ left: `${c.start * PX}px` }">
          <b>{{ i + 1 }}</b>{{ c.label }}
        </span>
      </div>
      <div :class="styles.head" aria-hidden="true">
        <span :class="styles.line" />
        <span :class="styles.pill">
          <b :class="styles.at">{{ formatMediaTime(time) }}</b>
          <span v-if="dragging && chapter" :key="chapter.key" :class="[styles.where, kit.swap]">{{ chapter.label }}</span>
        </span>
      </div>
    </template>
    <template v-else>
      <i v-for="(b, j) in wave" :key="j" :class="styles.bar" aria-hidden="true" :data-on="j < played ? '' : undefined" :style="{ '--h': b.h.toFixed(3) }" />
    </template>
  </div>
</template>
