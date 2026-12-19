<script setup lang="ts">
/**
 * PlayButton — the one play / pause button of the media parts and blocks. A
 * round IconButton whose glyph and name follow the state: play, pause, and a
 * replay named "Play again" once playback has ended.
 */
import { computed } from 'vue';
import { enGeneralMedia } from '@orvain/utils';
import { iconMediaReplay, iconPauseSolid, iconPlaySolid } from '@orvain/icons';
import IconButton from '../IconButton/IconButton.vue';
import type { IconButtonMatchSize, IconButtonSize } from '../IconButton/IconButton.vue';
import { useMessages } from '../../internal/useMessages';

/** `sm` 24, `md` 36 (default), `lg` 54: the IconButton box. */
export type PlayButtonSize = 'sm' | 'md' | 'lg';

/** `ink` (default): the card button, a solid ink IconButton (`primary`, intent `ink`). `onMedia`: an IconButton `glass`, for a picture or a film. */
export type PlayButtonLook = 'ink' | 'onMedia';

export interface PlayButtonProps {
  /** Playing now: the glyph is pause and the name "Pause". */
  playing?: boolean;
  /** Playback reached the end: the glyph is a replay and the name "Play again". */
  ended?: boolean;
  /** Default `md`. */
  size?: PlayButtonSize;
  /** Default `ink`. */
  look?: PlayButtonLook;
}

const props = withDefaults(defineProps<PlayButtonProps>(), { playing: false, ended: false, size: 'md', look: 'ink' });
const emit = defineEmits<{
  /** The press asks for this state: pause while playing, otherwise play (also from the end). */
  (e: 'update:playing', playing: boolean): void;
  (e: 'playingChange', playing: boolean): void;
}>();

const t = useMessages(enGeneralMedia);
const BOX: Record<PlayButtonSize, IconButtonSize> = { sm: 24, md: 36, lg: 54 };
/** The solid ink button is a FlatButton twin, which has no 54 step: its large one is the 48 `md`. */
const INK_BOX: Record<PlayButtonSize, IconButtonSize | IconButtonMatchSize> = { sm: 24, md: 36, lg: 'md' };
const on = computed(() => props.playing && !props.ended);
const name = computed(() => (props.ended ? t('general.media.playAgain') : props.playing ? t('general.media.pause') : t('general.media.play')));
const icon = computed(() => (props.ended ? iconMediaReplay : on.value ? iconPauseSolid : iconPlaySolid));
const press = () => {
  emit('update:playing', !on.value);
  emit('playingChange', !on.value);
};
</script>

<template>
  <IconButton :size="look === 'onMedia' ? BOX[size] : INK_BOX[size]" shape="round" :look="look === 'onMedia' ? 'glass' : 'primary'" :intent="look === 'onMedia' ? undefined : 'ink'" :icon="icon" :aria-label="name" :data-playing="on ? '' : undefined" @click="press" />
</template>
