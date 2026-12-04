<script setup lang="ts">
import { computed, onBeforeUnmount, watch } from 'vue';
import { clsx } from 'clsx';
import {
  DEFAULT_TOAST_LABELS,
  IslandMachine,
  enDataAlertBlocks,
  enDataTextAreaBlocks,
  toastBlockLabels,
  type ToastBlockLabels,
  type ToastItem,
} from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import IslandView from '../../alerts/ToastParts/IslandView.vue';
import shell from '@orvain/styles/components/blocks/alerts/AlertShell/AlertShell.module.css';
import toast from '@orvain/styles/components/blocks/alerts/ToastBlocks/ToastBlocks.module.css';
import styles from '@orvain/styles/components/blocks/textareas/TextAreaBlocks/TextAreaBlocks.module.css';

/**
 * The confirmation a block shows after a send: the Toast Island's ink pill (IslandView of the toast blocks), with an Undo that
 * puts the text back. A new send morphs the pill to the new words; the pill's dismiss and Undo both hide it.
 */
const props = defineProps<{ state: { id: number; text: string; undo?: (() => void) | undefined } | null }>();
const emit = defineEmits<{ hide: [] }>();
const t = useMessages(enDataTextAreaBlocks);
const ta = useMessages(enDataAlertBlocks);
const L = computed<ToastBlockLabels>(() => ({ ...DEFAULT_TOAST_LABELS, ...toastBlockLabels(ta) }));
const machine = new IslandMachine({ say: () => undefined });
const fallback = () => null;

watch(
  () => props.state,
  (state) => {
    const top = machine.snapshotTop();
    if (!state) {
      if (top) machine.dismiss(top);
      return;
    }
    const patch: Partial<ToastItem> = {
      text: state.text,
      act: state.undo ? t('data.textAreaBlocks.undo') : null,
      on: (a: string) => {
        if (a !== 'act') return;
        state.undo?.();
        emit('hide');
      },
      onGone: () => emit('hide'),
    };
    if (top) machine.update(top, patch);
    else machine.push({ ...patch, k: 'success' });
  },
  { immediate: true },
);
onBeforeUnmount(() => machine.destroy());
</script>

<template>
  <div :class="styles.ran">
    <div :class="clsx(shell.mock, toast.mock)">
      <IslandView :machine="machine" :labels="L" :fallback="fallback" />
    </div>
  </div>
</template>
