<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { clsx } from 'clsx';
import { UploadLineMotion, type UploadLineFrame, type UploadLineStatus, type UploadState } from '@orvain/utils';
import styles from '@orvain/styles/components/blocks/upload/UploadParts/UploadParts.module.css';

/**
 * The upload progress line: 2px on a track, a comet head and a streak while it
 * runs, slack when paused (it sags, springs flat and greys), a kink where it
 * broke, and a contraction into a check at the end. The shared piece of the
 * file-upload family: rows, tiles, the failure card and (later) the batch card
 * all draw it. Internal to the upload blocks.
 */
const props = withDefaults(
  defineProps<{
    /** 0 to 100. */
    pct: number;
    /** What the transfer is doing: drives running, slack (paused), error and the finish. */
    state: UploadState;
    /** Accessible name of the progress bar. */
    label: string;
    live?: boolean;
    /** A kink where a file of the batch broke. */
    kinked?: boolean;
    /** Contract into the start, then emit `finished` (the check takes over). */
    finish?: boolean;
    track?: boolean;
    onDark?: boolean;
    lift?: number;
    rest?: number;
    sag?: number;
    sw?: number;
    inset?: number;
    head?: number;
    streak?: boolean;
  }>(),
  { live: false, kinked: false, finish: false, track: false, onDark: false, lift: undefined, rest: undefined, sag: undefined, sw: undefined, inset: undefined, head: undefined, streak: undefined },
);
const emit = defineEmits<{ finished: [] }>();

const EMPTY: UploadLineFrame = { width: 1, height: 12, main: '', err: '', streak: '', head: null, headHidden: true };
const host = ref<HTMLDivElement | null>(null);
const frame = ref<UploadLineFrame>(EMPTY);
const status = ref<UploadLineStatus>({ tone: 'brand', slack: false, kinked: false, healing: false });
let motion: UploadLineMotion | null = null;
let ro: ResizeObserver | undefined;
let first = true;
let prev: UploadState = props.state;
let prevKink = false;
const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

onMounted(() => {
  const el = host.value;
  if (!el) return;
  motion = new UploadLineMotion(
    { lift: props.lift, rest: props.rest, sag: props.sag, sw: props.sw, inset: props.inset, head: props.head, streak: props.streak, reducedMotion: reduced },
    (f) => (frame.value = f),
    (s) => (status.value = s),
  );
  motion.setWidth(el.clientWidth);
  ro = new ResizeObserver(() => motion?.setWidth(el.clientWidth));
  ro.observe(el);
  motion.set(props.pct);
  const state = props.state;
  if (state === 'queued') motion.tone('muted');
  else if (state === 'paused') motion.pause(false);
  else if (state === 'failed') {
    motion.pause(false);
    motion.tone('err');
  } else if (state === 'done' || state === 'canceled') motion.tone('gone');
  first = false;
});
onBeforeUnmount(() => {
  ro?.disconnect();
  motion?.destroy();
});

watch(
  () => props.pct,
  (v) => motion?.set(v),
);
watch(
  () => props.state,
  (state) => {
    const m = motion;
    if (!m || first) return;
    const was = prev;
    prev = state;
    if (state === was) return;
    if (state === 'paused') m.pause();
    else if (state === 'uploading') m.resume('brand', was === 'paused' || was === 'failed');
    else if (state === 'failed') {
      m.pause();
      m.tone('err');
    } else if (state === 'done') m.tone('gone');
    else if (state === 'queued') m.tone('muted');
    else if (state === 'canceled') m.tone('gone');
  },
);
watch(
  () => props.kinked,
  (k) => {
    if (!motion || prevKink === k) return;
    prevKink = k;
    motion.kink(k);
  },
);
watch(
  () => props.finish,
  (f) => {
    if (!motion || !f) return;
    motion.set(100);
    motion.contract(() => emit('finished'));
  },
);

const showHead = computed(() => !!props.head && !!frame.value.head && !frame.value.headHidden);
const sw = computed(() => props.sw ?? 2);
</script>

<template>
  <div
    ref="host"
    role="progressbar"
    :aria-label="props.label"
    :aria-valuemin="0"
    :aria-valuemax="100"
    :aria-valuenow="Math.round(props.pct)"
    :data-tone="status.tone"
    :class="clsx(styles.lnh, props.live && !status.slack && styles.lnhLive, status.slack && styles.lnhSlack, status.kinked && styles.lnhKinked, props.track && styles.lnhTrack, props.track && props.state === 'done' && styles.lnhTrackOff, props.onDark && styles.lnhOn)"
  >
    <svg :class="styles.lns" aria-hidden="true" :width="frame.width" :height="frame.height" :viewBox="`0 0 ${frame.width} ${frame.height}`">
      <path :class="styles.lm" :d="frame.main" :stroke-width="sw" fill="none" stroke-linecap="round" stroke-linejoin="round" />
      <path :class="styles.le" :d="frame.err" :stroke-width="sw" fill="none" stroke-linecap="round" stroke-linejoin="round" />
      <path v-if="props.streak" :class="styles.lk" :d="frame.streak" :stroke-width="sw" fill="none" stroke-linecap="round" :path-length="100" />
      <g v-if="showHead && frame.head" :class="styles.lhd" :transform="`translate(${frame.head.x.toFixed(1)} ${frame.head.y.toFixed(2)})`">
        <circle :class="styles.lha" :r="(props.head ?? 0) * 0.9" :cx="0" :cy="0" />
        <circle :class="styles.ldt" :r="(props.head ?? 0) / 2" :cx="0" :cy="0" />
      </g>
    </svg>
  </div>
</template>
