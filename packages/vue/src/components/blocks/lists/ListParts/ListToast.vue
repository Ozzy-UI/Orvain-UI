<script setup lang="ts">
import { iconUndo } from '@orvain/icons';
import { enDataLists } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import ToastChip from '../../overlay/Toast/ToastChip.vue';
import styles from '@orvain/styles/components/blocks/lists/ListParts/ListParts.module.css';

/** The base Toast chip (ink) floating over the card's foot, spaced by tokens, with a message and Undo; it leaves after five seconds. Internal to the list blocks. */
const props = defineProps<{ message: string; undoable?: boolean }>();
const emit = defineEmits<{ undo: []; done: [] }>();
const t = useMessages(enDataLists);
</script>

<template>
  <ToastChip
    :class="styles.toast"
    status="success"
    :title="props.message"
    :duration="5000"
    :action="props.undoable ? { label: t('data.lists.undo'), icon: iconUndo, onClick: () => emit('undo') } : undefined"
    @dismiss="emit('done')"
  />
</template>
