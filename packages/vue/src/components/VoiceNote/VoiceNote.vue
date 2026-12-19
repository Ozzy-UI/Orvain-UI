<script setup lang="ts">
/**
 * VoiceNote — a voice message at chat size: play, a small wave you press to
 * seek, the time counting down, the speed, and the words when asked.
 */
import { computed, getCurrentInstance, ref, useId } from 'vue';
import { enCommon, enGeneralMedia, enGeneralVoiceNote, formatMediaTime } from '@orvain/utils';
import { iconClose, iconMediaTranscript } from '@orvain/icons';
import Card from '../Card/Card.vue';
import Badge from '../Badge/Badge.vue';
import ChartState from '../Chart/ChartState.vue';
import type { CardRadius, CardVariant } from '../Card/Card.vue';
import FlatButton from '../FlatButton/FlatButton.vue';
import Fold from '../Fold/Fold.vue';
import IconBase from '../Icon/IconBase.vue';
import IconButton from '../IconButton/IconButton.vue';
import PlayButton from '../PlayButton/PlayButton.vue';
import type { PlayButtonSize } from '../PlayButton/PlayButton.vue';
import RollText from '../RollText/RollText.vue';
import SpeedControl from '../SpeedControl/SpeedControl.vue';
import Text from '../Text/Text.vue';
import TimeLabel from '../TimeLabel/TimeLabel.vue';
import Waveform from '../Waveform/Waveform.vue';
import { usePlayback } from '../usePlayback';
import { useMessages } from '../../internal/useMessages';
import { useControllableState } from '../../internal/useControllableState';
import styles from '@orvain/styles/components/VoiceNote/VoiceNote.module.css';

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
  /** Playback rate (controlled). Cycles through the shared media rates. */
  rate?: number;
  /** The words are showing (controlled). */
  textOpen?: boolean;
  /** Heard at least once; until then a soft "Not heard yet" badge sits by the time. Default false.
   *  The attachment look shows the badge only when this is passed as `false`; the card and chip never do. */
  heard?: boolean;
  /** `bubble` (default), `attachment` (a plain tile), `card` or `chip` (one line, see the type). */
  appearance?: VoiceNoteAppearance;
  /** Attachment look: a caption after the time ("Voice note"). */
  label?: string;
  /** The name of the remove button (default "Remove"). */
  removeLabel?: string;
  /** `ready` (default), or `loading`, `empty` and `error`: the shared one-line state on the note's card. */
  state?: 'ready' | 'loading' | 'empty' | 'error';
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
  state: 'ready',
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
  /** Attachment and card looks: listening to it shows a remove ×. On the attachment tile, Delete or Backspace on the focused tile removes too. */
  (e: 'remove'): void;
  /** A listener shows Retry in the `error` and `empty` states. */
  (e: 'retry'): void;
}>();

const t = useMessages(enGeneralVoiceNote, enGeneralMedia, enCommon);
const audio = ref<HTMLAudioElement | null>(null);
const d = computed(() => Math.max(0, props.duration));
const { playing, time, rate, ended, setTime, setRate, toggle } = usePlayback({
  duration: d,
  playing: () => props.playing,
  time: () => props.time,
  rate: () => props.rate,
  onPlayingChange: (v) => (emit('update:playing', v), emit('playingChange', v)),
  onTimeChange: (v) => (emit('update:time', v), emit('timeChange', v)),
  onRateChange: (v) => (emit('update:rate', v), emit('rateChange', v)),
  element: audio,
  name: 'VoiceNote',
});
const [textOpen, setTextOpen] = useControllableState({ value: () => props.textOpen, defaultValue: false, onChange: (v) => (emit('update:textOpen', v), emit('textOpenChange', v)), name: 'VoiceNote textOpen' });
const [heard, setHeard] = useControllableState({ value: () => props.heard, defaultValue: false, name: 'VoiceNote heard' });
const foldId = useId();

const press = () => {
  if (!playing.value) setHeard(true);
  toggle();
};
const seek = (v: number) => {
  setHeard(true);
  setTime(v);
};
const started = computed(() => playing.value || time.value > 0);
const instance = getCurrentInstance();
const attachment = computed(() => props.appearance === 'attachment');
const line = computed(() => props.appearance === 'card' || props.appearance === 'chip');
const plain = computed(() => props.appearance !== 'bubble');
// the × shows on the attachment tile and the card; only the attachment tile is one focusable group
const removable = computed(() => (attachment.value || props.appearance === 'card') && !!instance?.vnode.props?.onRemove);
const group = computed(() => attachment.value && removable.value);
// The plain looks have no "new message" dot unless the caller says it is unheard.
const unheard = computed(() => (plain.value ? props.heard === false && !heard.value : !heard.value));
/** The look of each appearance, from the library's own parts. */
const LOOK: Record<VoiceNoteAppearance, { variant: CardVariant; radius: CardRadius; play: PlayButtonSize }> = {
  bubble: { variant: 'soft', radius: 'xl', play: 'md' },
  attachment: { variant: 'flat', radius: 'lg', play: 'md' },
  card: { variant: 'lifted', radius: 'lg', play: 'md' },
  chip: { variant: 'bordered', radius: 'xl', play: 'sm' },
};
const look = computed(() => LOOK[props.appearance]);
const groupAttrs = computed(() =>
  group.value ? { role: 'group', tabindex: 0, 'aria-label': [props.label, formatMediaTime(d.value)].filter(Boolean).join(', ') } : {},
);
const onKeydown = (e: KeyboardEvent) => {
  if (group.value && !e.defaultPrevented && (e.key === 'Delete' || e.key === 'Backspace') && e.target === e.currentTarget) {
    e.preventDefault();
    emit('remove');
  }
};
</script>

<template>
  <div v-if="state !== 'ready'" :data-appearance="plain ? appearance : undefined" :class="styles.root">
    <Card :variant="look.variant" :radius="look.radius" padding="none" :class="styles.note">
      <ChartState :class="[styles.state, state !== 'loading' && styles.stateTall]" :dense="state === 'loading'" tile :state="state" family="line" illustration="files-filled-floor" :name="label" :retry="!!instance?.vnode.props?.onRetry" @retry="emit('retry')" />
    </Card>
  </div>
  <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -- with a remove listener the tile is a focusable group: Delete removes it (the × button does the same) -->
  <div
    v-else
    :data-playing="playing ? '' : undefined"
    :data-text="textOpen ? '' : undefined"
    :data-appearance="plain ? appearance : undefined"
    :data-removable="removable ? '' : undefined"
    v-bind="groupAttrs"
    :class="styles.root"
    @keydown="onKeydown"
  >
    <Card :variant="look.variant" :radius="look.radius" padding="none" :class="styles.note">
      <PlayButton
        :size="look.play"
        :class="styles.play"
        :playing="playing"
        :ended="ended"
        :aria-label="playing ? t('general.voiceNote.pause') : t('general.voiceNote.play', { duration: formatMediaTime(d) })"
        @update:playing="press"
      />
      <span v-if="attachment" :class="styles.body">
        <Waveform layout="compact" :class="styles.wave" :peaks="peaks" :duration="d" :time="time" @seek="seek" />
        <span :class="styles.caption">
          <Badge v-if="unheard" appearance="soft" intent="neutral" size="2xs" pill :label="t('general.voiceNote.unheard')" data-unheard="" :class="styles.unheard" />
          <TimeLabel :kind="started ? 'remaining' : 'elapsed'" :value="started ? d - time : d" :now="playing" size="xs" />
          <Text v-if="label" as="span" :size="12" weight="medium" tone="muted">{{ ` · ${label}` }}</Text>
        </span>
      </span>
      <template v-else-if="line">
        <Waveform layout="compact" :class="styles.wave" :peaks="peaks" :duration="d" :time="time" @seek="seek" />
        <TimeLabel :kind="started ? 'remaining' : 'elapsed'" :value="started ? d - time : d" :now="playing" size="xs" />
      </template>
      <template v-else>
        <Waveform layout="compact" :class="styles.wave" :peaks="peaks" :duration="d" :time="time" @seek="seek" />
        <span :class="styles.meta">
          <Badge v-if="unheard" appearance="soft" intent="neutral" size="2xs" pill :label="t('general.voiceNote.unheard')" data-unheard="" :class="styles.unheard" />
          <TimeLabel :kind="started ? 'remaining' : 'elapsed'" :value="started ? d - time : d" :now="playing" size="xs" />
          <SpeedControl :rate="rate" @update:rate="setRate" />
        </span>
      </template>
      <IconButton
        v-if="removable"
        :size="attachment ? 20 : 24"
        :look="attachment ? 'tertiary' : 'inverse'"
        shape="round"
        :class="styles.remove"
        :icon="iconClose"
        :aria-label="removeLabel ?? t('common.remove')"
        @click="emit('remove')"
      />
    </Card>
    <template v-if="text">
      <Fold :id="foldId" :open="textOpen" fade>
        <Text as="p" :size="14" tone="secondary" :class="styles.text">{{ text }}</Text>
      </Fold>
      <FlatButton variant="quiet" size="3xs" pill left-icon :right-icon="false" :aria-expanded="textOpen" :aria-controls="foldId" @click="setTextOpen(!textOpen)">
        <template #swapLeftIcon><IconBase :icon="iconMediaTranscript" :size="14" /></template>
        <RollText :value="textOpen ? t('general.voiceNote.hideText') : t('general.voiceNote.showText')" />
      </FlatButton>
    </template>
    <!-- eslint-disable-next-line vuejs-accessibility/media-has-caption -- a hidden source for the note; its words are the Text panel -->
    <audio v-if="src" ref="audio" :src="src" preload="none" hidden />
  </div>
</template>
