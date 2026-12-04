<script setup lang="ts">
import { ref } from 'vue';
import { clsx } from 'clsx';
import { enDataTextAreaBlocks, taExtText, taSizeText, type TaAttachments, type TaFileSource } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import FileInputTrigger from '../../../FileInputTrigger/FileInputTrigger.vue';
import DropdownMenuItem from '../../../DropdownMenuItem/DropdownMenuItem.vue';
import styles from '@orvain/styles/components/blocks/textareas/TextAreaBlocks/TextAreaBlocks.module.css';
import FileThumb from './FileThumb.vue';
import Gl from './Gl.vue';
import PopMenu from './PopMenu.vue';
import { useMenu, type MenuTriggerProps } from './menuTrigger';

/** + menu: upload, a link, a Figma frame once connected, recent files. */
const props = withDefaults(defineProps<{ attachments: TaAttachments; recent?: readonly TaFileSource[]; link?: TaFileSource; figma?: TaFileSource; accept?: string; below?: boolean; alignEnd?: boolean; dock?: boolean }>(), {
  recent: () => [],
  link: undefined,
  figma: undefined,
  accept: undefined,
  below: false,
  alignEnd: false,
  dock: false,
});
defineSlots<{ trigger(p: MenuTriggerProps): unknown }>();
const t = useMessages(enDataTextAreaBlocks);
const m = useMenu('menu');
const input = ref<{ open: () => void } | null>(null);

function pickOne(k: string) {
  m.open.value = false;
  if (k === 'up') {
    input.value?.open();
    return;
  }
  m.btn.value?.focus({ preventScroll: true });
  const src = k === 'fig' ? props.figma : k === 'link' ? props.link : props.recent.find((f) => f.key === k);
  if (src) props.attachments.add(src);
}
const free = () => props.recent.filter((f) => !props.attachments.has(f.key)).slice(0, 3);
</script>

<template>
  <span :ref="(el) => (m.anchor.value = el as HTMLElement | null)" :class="clsx(styles.anch)">
    <slot name="trigger" v-bind="m.slot()" />
    <FileInputTrigger ref="input" multiple :accept="accept" @files="(files) => files.forEach((f) => void attachments.addReal(f))" />
    <PopMenu :open="m.open.value" :anchor="m.anchor.value" :trigger="m.btn.value" :label="t('data.textAreaBlocks.addFiles')" :below="below" :align-end="alignEnd" :dock="dock" :class-name="styles.menuCard" @close="m.close">
      <DropdownMenuItem :row-size="44" :label="t('data.textAreaBlocks.uploadFromComputer')" :second-line="t('data.textAreaBlocks.dropHint')" :show-sub-label="false" :show-checkbox="false" data-k="up" @click="pickOne('up')">
        <template #leading><Gl n="upload" :size="20" /></template>
      </DropdownMenuItem>
      <DropdownMenuItem v-if="link" :row-size="44" :label="t('data.textAreaBlocks.addLink')" :second-line="link.name" :show-sub-label="false" :show-checkbox="false" data-k="link" @click="pickOne('link')">
        <template #leading><Gl n="link" :size="20" /></template>
      </DropdownMenuItem>
      <DropdownMenuItem v-if="figma" :row-size="44" :label="t('data.textAreaBlocks.figmaFrame')" :second-line="figma.name" :show-sub-label="false" :show-checkbox="false" data-k="fig" @click="pickOne('fig')">
        <template #leading><FileThumb kind="fig" size="sm" /></template>
      </DropdownMenuItem>
      <p v-if="free().length" :class="styles.overline">{{ t('data.textAreaBlocks.recent') }}</p>
      <DropdownMenuItem v-for="f in free()" :key="f.key" :row-size="44" :label="f.name" :second-line="`${f.size ? `${taSizeText(f.size)} · ` : ''}${taExtText(f)}`" :show-sub-label="false" :show-checkbox="false" :data-k="f.key" @click="pickOne(f.key)">
        <template #leading><FileThumb :kind="f.kind" :src="f.src" size="sm" /></template>
      </DropdownMenuItem>
    </PopMenu>
  </span>
</template>
