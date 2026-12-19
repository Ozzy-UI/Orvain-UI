<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { clsx } from 'clsx';
import { enDataTextAreaBlocks, taClock } from '@orvain/utils';
import { iconClose, iconPauseSolid, iconPlaySolid } from '@orvain/icons';
import IconBase from '../../../Icon/IconBase.vue';
import EditorIconButton from '../../../EditorIconButton/EditorIconButton.vue';
import { useMessages } from '../../../../internal/useMessages';
import Waveform from '../../../Waveform/Waveform.vue';
import IconButton from '../../../IconButton/IconButton.vue';
import styles from '@orvain/styles/components/blocks/textareas/TextAreaBlocks/TextAreaBlocks.module.css';
import Gl from './Gl.vue';
import { useClip } from './useClip';

/** The review state of the recorder: play, scrub, discard, keep. */
const props = defineProps<{ seconds: number; amps: number[] }>();
const emit = defineEmits<{ keep: []; cancel: [] }>();
const t = useMessages(enDataTextAreaBlocks);
const clip = useClip(() => props.seconds, () => props.amps, 0.78);
const keep = ref<{ el: HTMLElement | null } | null>(null);
let timer: ReturnType<typeof setTimeout> | undefined;
onMounted(() => {
  timer = setTimeout(() => keep.value?.el?.focus({ preventScroll: true }), 30);
});
onBeforeUnmount(() => timer && clearTimeout(timer));
</script>

<template>
  <IconButton look="primary" intent="inverse" size="3xs" :aria-label="clip.playing.value ? t('data.textAreaBlocks.pause') : t('data.textAreaBlocks.play')" @click="clip.toggle">
    <IconBase :icon="clip.playing.value ? iconPauseSolid : iconPlaySolid" :size="16" />
  </IconButton>
  <span :class="styles.recLive">
    <Waveform layout="compact" :class="styles.recWave" :peaks="amps" :duration="seconds" :time="clip.p.value * seconds" :label="t('data.textAreaBlocks.voiceNote')" @seek="(x) => clip.seek(x / seconds)" />
  </span>
  <span :class="styles.recTime">{{ taClock(clip.p.value > 0 ? clip.p.value * seconds : seconds) }}</span>
  <EditorIconButton
    variant="toolbar"
    :name="t('data.textAreaBlocks.discard')"
    shortcut="Escape"
    shortcut-text="esc"
    tip-side="top"
    on-ink :class="styles.recBtn"
    @click="() => { clip.pause(); emit('cancel'); }"
  >
    <IconBase :icon="iconClose" :size="16" />
  </EditorIconButton>
  <EditorIconButton
    ref="keep"
    variant="toolbar"
    :name="t('data.textAreaBlocks.add')"
    shortcut-text="↵"
    tip-side="top"
    on-ink :class="clsx(styles.recBtn, styles.recKeep)"
    @click="() => { clip.pause(); emit('keep'); }"
  >
    <Gl n="check" :size="16" />
  </EditorIconButton>
</template>
