<script setup lang="ts">
import { clsx } from 'clsx';
import { iconAccordionPlus } from '@orvain/icons';
import FlatButton from '../FlatButton/FlatButton.vue';
import IconBase from '../Icon/IconBase.vue';
import styles from '@orvain/styles/components/KanbanColumn/KanbanColumn.module.css';

/** KanbanAddRow: the quiet full-width "Add" row under a Kanban Column's cards (a tertiary Flat Button with a plus). */
export interface KanbanAddRowProps {
  /** The words: "Add task". Give a fuller `aria-label` ("Add task in Review") where the column is not clear from the words. */
  label: string;
  /** The column's id for the shared drag and draft code (`data-tb-addrow`). */
  columnId?: string | undefined;
  /** `start` (default) or `center`. */
  align?: 'start' | 'center' | undefined;
}

const props = withDefaults(defineProps<KanbanAddRowProps>(), {
  columnId: undefined,
  align: 'start',
});
</script>

<template>
  <FlatButton
    variant="tertiary"
    intent="neutral"
    size="xs"
    :left-icon="false"
    :right-icon="false"
    :class="clsx(styles.addRow, props.align === 'center' && styles.addRowCenter)"
    :data-tb-addrow="props.columnId"
  >
    <template #swapLeftIcon><IconBase :icon="iconAccordionPlus" :size="16" :stroke-width="1.6" /></template>
    {{ props.label }}
  </FlatButton>
</template>
