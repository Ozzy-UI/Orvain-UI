<script setup lang="ts">
import { clsx } from 'clsx';
import { enDataTextAreaBlocks, taExtText, taSizeText, type TaAttachment } from '@orvain/utils';
import { iconClose } from '@orvain/icons';
import IconBase from '../../../Icon/IconBase.vue';
import { useMessages } from '../../../../internal/useMessages';
import IconButton from '../../../IconButton/IconButton.vue';
import styles from '@orvain/styles/components/blocks/textareas/TextAreaBlocks/TextAreaBlocks.module.css';
import FileThumb from './FileThumb.vue';
import VoiceTile from './VoiceTile.vue';

/**
 * The attachment tile family: image, file, link, Figma frame and voice note. 54px tall, equal inset
 * on every side, the thumbnail a corner smaller than the tile, the name and its meta centred, the
 * remove × inside the tile (hover or focus, always on touch).
 */
const props = defineProps<{ items: readonly TaAttachment[]; disabled?: boolean }>();
const emit = defineEmits<{ remove: [id: string] }>();
const t = useMessages(enDataTextAreaBlocks);
const meta = (f: TaAttachment) => (f.kind === 'fig' ? t('data.textAreaBlocks.figmaFrame') : f.kind === 'link' ? `${t('data.textAreaBlocks.link')} · orvain.dev` : `${taSizeText(f.size)} · ${taExtText(f)}`);
function del(e: KeyboardEvent, id: string) {
  if (!props.disabled && (e.key === 'Delete' || e.key === 'Backspace') && e.target === e.currentTarget) {
    e.preventDefault();
    emit('remove', id);
  }
}
</script>

<template>
  <fieldset v-if="items.length" :class="clsx(styles.atts, styles.fs)" :disabled="disabled">
    <template v-for="f in items" :key="f.id">
      <VoiceTile v-if="f.kind === 'voice'" :item="f" @remove="!disabled && emit('remove', f.id)" />
      <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -->
      <div v-else :class="clsx(styles.tile, !f.done && styles.tileUp)" role="group" tabindex="0" :data-id="f.id" :aria-label="t(f.done ? 'data.textAreaBlocks.fileRemoveHint' : 'data.textAreaBlocks.fileUploadingHint', { name: f.name })" @keydown="del($event, f.id)">
        <FileThumb :kind="f.kind" :src="f.src" size="lg" :busy="!f.done" />
        <span :class="styles.tileText">
          <b>{{ f.name }}</b>
          <small>{{ f.done ? meta(f) : t('data.textAreaBlocks.uploading', { pct: Math.round(f.progress * 100) }) }}</small>
        </span>
        <IconButton :size="20" look="primary" shape="round" :class="styles.tileX" :aria-label="t('data.textAreaBlocks.removeName', { name: f.name })" @click="emit('remove', f.id)">
          <IconBase :icon="iconClose" :size="12" :stroke-width="2.2" />
        </IconButton>
      </div>
    </template>
  </fieldset>
</template>
