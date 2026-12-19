<script lang="ts">
/** `done`: a green tick. `undone`: a grey minus (it was taken back). `error`: a red cross. */
export type AiReceiptTone = 'done' | 'undone' | 'error';

export interface AiReceiptProps {
  /** After it, quieter: where, how many, why. Or the `detail` slot. */
  detail?: string;
  /** Default `done`. */
  tone?: AiReceiptTone;
  /** Default "Undo" (`general.aiFeedback.undo`). The Undo pill shows when there is an `undo` listener. */
  undoLabel?: string;
}
</script>

<script setup lang="ts">
import { computed, getCurrentInstance } from 'vue';
import { enGeneralAiFeedback } from '@orvain/utils';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import StatusIcon from '../../../StatusIcon/StatusIcon.vue';
import Text from '../../../Text/Text.vue';
import { useMessages } from '../../../../internal/useMessages';
import styles from '@orvain/styles/components/blocks/ai/AiReceipt/AiReceipt.module.css';

/**
 * AiReceipt — the done line after an assistant did something: a StatusIcon
 * (tick, minus or cross by `tone`), what happened, an optional quiet detail,
 * an optional Undo (FlatButton pill, small) and one more action (the `action`
 * slot). A polite live region, so the result is announced once.
 */
const props = withDefaults(defineProps<AiReceiptProps>(), { detail: undefined, tone: 'done', undoLabel: undefined });
const emit = defineEmits<{
  /** Undo was pressed. Its presence (a listener) shows the Undo pill. */
  undo: [];
}>();
defineSlots<{
  default?: () => unknown;
  detail?: () => unknown;
  /** One more action after Undo (an "Open" FlatButton pill, a link). */
  action?: () => unknown;
}>();
const t = useMessages(enGeneralAiFeedback);
const instance = getCurrentInstance();
const undoable = computed(() => !!instance?.vnode.props?.onUndo);
const STATUS = { done: 'done', undone: 'skipped', error: 'failed' } as const;
const status = computed(() => STATUS[props.tone]);
</script>

<template>
  <div role="status" :class="styles.root" :data-tone="tone">
    <StatusIcon :status="status" appearance="badge" aria-hidden="true" />
    <span :class="styles.text">
      <Text as="span" variant="body" :size="14" weight="medium"><slot /></Text>
      <Text v-if="detail != null || $slots.detail" as="span" variant="caption" :size="12"><slot name="detail">{{ detail }}</slot></Text>
    </span>
    <span v-if="undoable || $slots.action" :class="styles.actions">
      <FlatButton v-if="undoable" variant="tertiary" intent="neutral" size="xs" pill :left-icon="false" :right-icon="false" @click="emit('undo')">{{ undoLabel ?? t('general.aiFeedback.undo') }}</FlatButton>
      <slot name="action" />
    </span>
  </div>
</template>
