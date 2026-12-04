<script setup lang="ts">
import { computed } from 'vue';
import { enDataTextAreaBlocks, taFakeAmps, type TaAttachment } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import VoiceNote from '../../../VoiceNote/VoiceNote.vue';
import styles from '@orvain/styles/components/blocks/textareas/TextAreaBlocks/TextAreaBlocks.module.css';

/** A recorded voice note as a tile: the base Voice Note in its attachment look (play, a wave you press to seek, the time, a remove ×; Delete removes it). */
const props = defineProps<{ item: TaAttachment }>();
const emit = defineEmits<{ remove: [] }>();
const t = useMessages(enDataTextAreaBlocks);
const sec = computed(() => props.item.seconds ?? 8);
const amps = computed(() => (props.item.bars && props.item.bars.length ? props.item.bars : taFakeAmps(80)));
const name = computed(() => t('data.textAreaBlocks.voiceNote'));
</script>

<template>
  <VoiceNote
    appearance="attachment"
    :class="styles.tileVoice"
    :duration="sec"
    :peaks="amps"
    :label="name"
    :aria-label="t('data.textAreaBlocks.fileRemoveHint', { name: `${name}, ${sec}` })"
    :data-id="item.id"
    :remove-label="t('data.textAreaBlocks.removeName', { name })"
    @remove="emit('remove')"
  />
</template>
