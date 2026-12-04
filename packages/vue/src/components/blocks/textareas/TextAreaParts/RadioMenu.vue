<script setup lang="ts">
import { clsx } from 'clsx';
import type { TaGlyph } from '@orvain/utils';
import DropdownMenuItem from '../../../DropdownMenuItem/DropdownMenuItem.vue';
import styles from '@orvain/styles/components/blocks/textareas/TextAreaBlocks/TextAreaBlocks.module.css';
import Gl from './Gl.vue';
import PopMenu from './PopMenu.vue';
import { useMenu, type MenuTriggerProps } from './menuTrigger';

/** A radio menu (depth): the current row carries the check. */
defineProps<{ items: readonly { id: string; name: string; hint?: string; glyph?: string }[]; value: string; label: string; below?: boolean; alignEnd?: boolean; dock?: boolean }>();
const emit = defineEmits<{ change: [id: string] }>();
defineSlots<{ trigger(p: MenuTriggerProps): unknown }>();
const m = useMenu('menu');
function choose(id: string) {
  emit('change', id);
  m.open.value = false;
  m.btn.value?.focus({ preventScroll: true });
}
</script>

<template>
  <span :ref="(el) => (m.anchor.value = el as HTMLElement | null)" :class="clsx(styles.anch)">
    <slot name="trigger" v-bind="m.slot()" />
    <PopMenu :open="m.open.value" :anchor="m.anchor.value" :trigger="m.btn.value" :label="label" :below="below" :align-end="alignEnd" :dock="dock" :class-name="clsx(styles.menuCard, styles.radioCard)" @close="m.close">
      <DropdownMenuItem v-for="x in items" :key="x.id" :row-size="44" :label="x.name" :second-line="x.hint" :show-sub-label="false" :show-checkbox="false" :show-leading="!!x.glyph" selection="single" :checked="x.id === value" highlight-selected :data-k="x.id" :data-label="x.name" @click="choose(x.id)">
        <template v-if="x.glyph" #leading><Gl :n="x.glyph as TaGlyph" :size="20" /></template>
      </DropdownMenuItem>
    </PopMenu>
  </span>
</template>
