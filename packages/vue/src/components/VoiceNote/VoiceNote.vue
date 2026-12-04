<script setup lang="ts">
/**
 * VoiceNote — a voice message at chat size: play, a small wave you press to
 * seek, the time counting down, the speed, and the words when asked.
 */
import { computed, getCurrentInstance, ref } from 'vue';
import { enCommon, enGeneralMedia, enGeneralVoiceNote, formatMediaRate, formatMediaTime } from '@orvain/utils';
import { iconClose, iconMediaTranscript, iconPauseSolid, iconPlaySolid } from '@orvain/icons';
import IconButton from '../IconButton/IconButton.vue';
import FlatButton from '../FlatButton/FlatButton.vue';
import IconBase from '../Icon/IconBase.vue';
import Waveform from '../Waveform/Waveform.vue';
import { useMessages } from '../../internal/useMessages';
import { useControllableState } from '../../internal/useControllableState';
import { useMediaClock } from '../../internal/useMediaClock';
import kit from '@orvain/styles/internal/MediaKit.module.css';
import styles from '@orvain/styles/components/VoiceNote/VoiceNote.module.css';

const RATES = [1, 1.5, 2] as const;

/** `bubble` (default): a chat message, one sharp corner, its own fill and edge, the speed chip.
 *  `attachment`: a plain tile for a recorded note attached to a message or a form: even corners,
 *  one flat fill, the wave over the time, no speed chip.
 *  `card`: one line (play, a short wave, the time) on a raised card with an edge, for a note
 *  waiting in a composer; a remove × sits on its corner.
 *  `chip`: the same line in a small pill with an edge, for a note sent with a question. */
export type VoiceNoteAppearance = 'bubble' | 'attachment' | 'card' | 'chip';

export interface VoiceNoteProps {
  /** Length, in seconds. */
  duration: number;
  /** Loudness, 0 to 1, evenly spread over the note. */
  peaks: readonly number[];
  /** The recording; without it the wave and the time still play. */
  src?: string;
  /** The words, for Show as text. */
  text?: string;
  /** Playing (controlled). */
  playing?: boolean;
  /** Where playback is, in seconds (controlled). */
  time?: number;
  /** Playback rate (controlled). Steps 1×, 1.5×, 2×. */
  rate?: number;
  /** The words are showing (controlled). */
  textOpen?: boolean;
  /** Heard at least once; until then a dot sits by the time. Default false.
   *  The attachment look shows the dot only when this is passed as `false`; the card and chip never do. */
  heard?: boolean;
  /** `bubble` (default), `attachment` (a plain tile), `card` or `chip` (one line, see the type). */
  appearance?: VoiceNoteAppearance;
  /** Attachment look: a caption after the time ("Voice note"). */
  label?: string;
  /** The name of the remove button (default "Remove"). */
  removeLabel?: string;
}

const props = withDefaults(defineProps<VoiceNoteProps>(), {
  src: undefined,
  text: undefined,
  playing: undefined,
  time: undefined,
  rate: undefined,
  textOpen: undefined,
  heard: undefined,
  appearance: 'bubble',
  label: undefined,
  removeLabel: undefined,
});
const emit = defineEmits<{
  (e: 'update:playing', playing: boolean): void;
  (e: 'playingChange', playing: boolean): void;
  (e: 'update:time', time: number): void;
  (e: 'timeChange', time: number): void;
  (e: 'update:rate', rate: number): void;
  (e: 'rateChange', rate: number): void;
  (e: 'update:textOpen', open: boolean): void;
  (e: 'textOpenChange', open: boolean): void;
  (e: 'update:heard', heard: boolean): void;
  (e: 'heardChange', heard: boolean): void;
  /** Attachment and card looks: listening to it shows a remove ×. On the attachment tile, Delete or Backspace on the focused tile removes too. */
  (e: 'remove'): void;
}>();

const t = useMessages(enGeneralVoiceNote, enGeneralMedia, enCommon);
const [playing, setPlaying] = useControllableState({ value: () => props.playing, defaultValue: false, onChange: (v) => (emit('update:playing', v), emit('playingChange', v)), name: 'VoiceNote playing' });
const [time, setTime] = useControllableState({ value: () => props.time, defaultValue: 0, onChange: (v) => (emit('update:time', v), emit('timeChange', v)), name: 'VoiceNote time' });
const [rate, setRate] = useControllableState({ value: () => props.rate, defaultValue: 1, onChange: (v) => (emit('update:rate', v), emit('rateChange', v)), name: 'VoiceNote rate' });
const [textOpen, setTextOpen] = useControllableState({ value: () => props.textOpen, defaultValue: false, onChange: (v) => (emit('update:textOpen', v), emit('textOpenChange', v)), name: 'VoiceNote textOpen' });
const [heard, setHeard] = useControllableState({ value: () => props.heard, defaultValue: false, onChange: (v) => (emit('update:heard', v), emit('heardChange', v)), name: 'VoiceNote heard' });
const audio = ref<HTMLAudioElement | null>(null);
const d = computed(() => Math.max(0, props.duration));

useMediaClock(() => ({ playing: playing.value, time: time.value, duration: d.value, rate: rate.value }), setTime, () => setPlaying(false), audio);

const toggle = () => {
  if (playing.value) return setPlaying(false);
  if (time.value >= d.value - 0.1) setTime(0);
  setHeard(true);
  setPlaying(true);
};
const seek = (v: number) => {
  setHeard(true);
  setTime(v);
};
const started = computed(() => playing.value || time.value > 0);
const words = computed(() => (props.text ? props.text.split(' ') : []));
const instance = getCurrentInstance();
const attachment = computed(() => props.appearance === 'attachment');
const line = computed(() => props.appearance === 'card' || props.appearance === 'chip');
const plain = computed(() => props.appearance !== 'bubble');
// the × shows on the attachment tile and the card; only the attachment tile is one focusable group
const removable = computed(() => (attachment.value || props.appearance === 'card') && !!instance?.vnode.props?.onRemove);
const group = computed(() => attachment.value && removable.value);
// The plain looks have no "new message" dot unless the caller says it is unheard.
const unheard = computed(() => (plain.value ? props.heard === false && !heard.value : !heard.value));
const playSize = computed(() => (attachment.value ? 40 : props.appearance === 'card' ? 32 : props.appearance === 'chip' ? 24 : 36));
const clock = computed(() => formatMediaTime(started.value ? d.value - time.value : d.value));
const groupAttrs = computed(() =>
  group.value ? { role: 'group', tabindex: 0, 'aria-label': [props.label, formatMediaTime(d.value)].filter(Boolean).join(', ') } : {},
);
const onKeydown = (e: KeyboardEvent) => {
  if (group.value && !e.defaultPrevented && (e.key === 'Delete' || e.key === 'Backspace') && e.target === e.currentTarget) {
    e.preventDefault();
    emit('remove');
  }
};
const nextRate = () => setRate(RATES[(RATES.indexOf(rate.value as (typeof RATES)[number]) + 1) % RATES.length]!);
</script>

<template>
  <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -- with a remove listener the tile is a focusable group: Delete removes it (the × button does the same) -->
  <div
    :data-playing="playing ? '' : undefined"
    :data-text="textOpen ? '' : undefined"
    :data-appearance="plain ? appearance : undefined"
    :data-removable="removable ? '' : undefined"
    v-bind="groupAttrs"
    :class="[kit.palette, styles.root]"
    @keydown="onKeydown"
  >
    <div :class="styles.note">
      <IconButton
        :size="playSize"
        shape="round"
        :look="line ? 'primary' : undefined"
        :class="line ? styles.linePlay : styles.play"
        :aria-label="playing ? t('general.voiceNote.pause') : t('general.voiceNote.play', { duration: formatMediaTime(d) })"
        @click="toggle"
      >
        <span :class="kit.pair">
          <IconBase :icon="iconPlaySolid" :size="line ? 13 : 16" :data-off="playing ? '' : undefined" />
          <IconBase :icon="iconPauseSolid" :size="line ? 13 : 16" :data-off="playing ? undefined : ''" />
        </span>
      </IconButton>
      <span v-if="attachment" :class="styles.body">
        <Waveform layout="compact" :class="styles.wave" :peaks="peaks" :duration="d" :time="time" @seek="seek" />
        <span :class="styles.caption" :data-unheard="unheard ? '' : undefined" :title="unheard ? t('general.voiceNote.unheard') : undefined">
          <span :class="styles.time">{{ clock }}</span>{{ label ? ` · ${label}` : '' }}
        </span>
      </span>
      <template v-else-if="line">
        <Waveform layout="compact" :class="styles.wave" :peaks="peaks" :duration="d" :time="time" @seek="seek" />
        <span :class="styles.time">{{ clock }}</span>
      </template>
      <template v-else>
        <Waveform layout="compact" :peaks="peaks" :duration="d" :time="time" @seek="seek" />
        <span :class="styles.meta" :data-unheard="unheard ? '' : undefined" :title="unheard ? t('general.voiceNote.unheard') : undefined">
          <span :class="styles.time">{{ clock }}</span>
          <FlatButton
            variant="secondary"
            intent="neutral"
            size="3xs"
            :left-icon="false"
            :right-icon="false"
            :class="styles.rate"
            :aria-label="t('general.media.speedValue', { rate: formatMediaRate(rate) })"
            @click="nextRate"
          >
            <span :key="rate" :class="kit.swap">{{ formatMediaRate(rate) }}</span>
          </FlatButton>
        </span>
      </template>
      <IconButton v-if="removable" :size="attachment ? 20 : 24" look="primary" shape="round" :class="styles.remove" :aria-label="removeLabel ?? t('common.remove')" @click="emit('remove')">
        <IconBase v-if="attachment" :icon="iconClose" :size="11" :stroke-width="2.2" />
        <IconBase v-else :icon="iconClose" :size="12" />
      </IconButton>
    </div>
    <template v-if="text">
      <div :class="kit.fold" :data-open="textOpen ? '' : undefined" :aria-hidden="textOpen ? undefined : true">
        <div>
          <p :class="styles.text">
            <span v-for="(w, i) in words" :key="i" :class="styles.word" :style="{ '--d': `${i * 22}ms` }">{{ w }} </span>
          </p>
        </div>
      </div>
      <button type="button" :class="styles.toggle" :aria-expanded="textOpen" @click="setTextOpen(!textOpen)">
        <IconBase :icon="iconMediaTranscript" :size="14" />
        <span :key="String(textOpen)" :class="kit.swap">{{ textOpen ? t('general.voiceNote.hideText') : t('general.voiceNote.showText') }}</span>
      </button>
    </template>
    <!-- eslint-disable-next-line vuejs-accessibility/media-has-caption -- a hidden source for the note; its words are the Text panel -->
    <audio v-if="src" ref="audio" :src="src" preload="none" hidden />
  </div>
</template>
