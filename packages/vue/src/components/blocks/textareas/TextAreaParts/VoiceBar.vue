<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { clsx } from 'clsx';
import { enDataTextAreaBlocks, taClock, taFakeAmps } from '@orvain/utils';
import { iconClose } from '@orvain/icons';
import IconBase from '../../../Icon/IconBase.vue';
import EditorIconButton from '../../../EditorIconButton/EditorIconButton.vue';
import Waveform from '../../../Waveform/Waveform.vue';
import { useMessages } from '../../../../internal/useMessages';
import styles from '@orvain/styles/components/blocks/textareas/TextAreaBlocks/TextAreaBlocks.module.css';
import VoiceReview from './VoiceReview.vue';

/**
 * The ink recorder that replaces the tool row (or grows out of the ink pill): a breathing dot, the live
 * Waveform (bars come in from the right), a tabular timer, discard and stop. Stop turns the same bar into a
 * review you can play and scrub; Add keeps it as a voice note, Escape or × throws it away. The
 * microphone is simulated (a speech-like envelope).
 */
const props = defineProps<{ announce?: (message: string) => void }>();
const emit = defineEmits<{ keep: [seconds: number, amps: number[]]; cancel: [] }>();
const t = useMessages(enDataTextAreaBlocks);
/** How often the recorder hears a level, in ms, and how many levels its simulated microphone holds. */
const LEVEL_MS = 110;
const MIC_LEVELS = 600;
const levels = ref<number[]>([]);
const stopBtn = ref<{ el: HTMLElement | null } | null>(null);
const secs = ref(0);
const review = ref<{ seconds: number; amps: number[] } | null>(null);
let hear: ReturnType<typeof setInterval> | undefined;
let t0 = 0;
let tick: ReturnType<typeof setInterval> | undefined;
let focusT: ReturnType<typeof setTimeout> | undefined;

function start() {
  t0 = performance.now();
  secs.value = 0;
  levels.value = [];
  // The simulated microphone: a speech-like envelope, one level every LEVEL_MS.
  const mic = taFakeAmps(MIC_LEVELS);
  hear = setInterval(() => (levels.value = [...levels.value, mic[levels.value.length % mic.length] ?? 0]), LEVEL_MS);
  tick = setInterval(() => (secs.value = Math.floor((performance.now() - t0) / 1000)), 250);
  focusT = setTimeout(() => stopBtn.value?.el?.focus({ preventScroll: true }), 30);
}
function end() {
  if (tick) clearInterval(tick);
  if (focusT) clearTimeout(focusT);
  if (hear) clearInterval(hear);
}
onMounted(start);
onBeforeUnmount(end);
watch(review, (r) => {
  if (!r) setTimeout(start, 0);
});

function stop() {
  const a = levels.value;
  end();
  const seconds = Math.max(4, Math.round((performance.now() - t0) / 1000));
  review.value = { seconds, amps: a.length > 8 ? a : taFakeAmps(60) };
  props.announce?.(t('data.textAreaBlocks.reviewRecording'));
}
function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    e.preventDefault();
    e.stopPropagation();
    emit('cancel');
  } else if (e.key === 'Enter' && (e.target as HTMLElement).tagName !== 'BUTTON') {
    e.preventDefault();
    if (review.value) emit('keep', review.value.seconds, review.value.amps);
    else stop();
  }
}
</script>

<template>
  <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -->
  <div :class="clsx(styles.rec, review && styles.recReview)" role="group" :aria-label="t('data.textAreaBlocks.voiceNote')" @keydown="onKey">
    <VoiceReview v-if="review" :seconds="review.seconds" :amps="review.amps" @keep="emit('keep', review!.seconds, review!.amps)" @cancel="emit('cancel')" />
    <template v-else>
      <i :class="styles.recDot" aria-hidden="true" />
      <span :class="styles.recLive"><Waveform layout="live" :levels="levels" :class="styles.recWave" /></span>
      <span :class="styles.recTime" role="timer" :aria-label="t('data.textAreaBlocks.voiceNote')">{{ taClock(secs) }}</span>
      <EditorIconButton
        variant="toolbar"
        :name="t('data.textAreaBlocks.discard')"
        shortcut="Escape"
        shortcut-text="esc"
        tip-side="top"
        on-ink :class="styles.recBtn"
        @click="emit('cancel')"
      >
        <IconBase :icon="iconClose" :size="16" />
      </EditorIconButton>
      <EditorIconButton
        ref="stopBtn"
        variant="toolbar"
        :name="t('data.textAreaBlocks.stopRecording')"
        tip-side="top"
        on-ink :class="clsx(styles.recBtn, styles.recKeep)"
        @click="stop"
      >
        <i :class="styles.recSquare" />
      </EditorIconButton>
    </template>
  </div>
</template>
