<script setup lang="ts">
import KbdKey from '../../../KbdKey/KbdKey.vue';
import styles from '@orvain/styles/components/blocks/kanban/KanbanParts/KanbanParts.module.css';

/** KanbanKeyHint: the quiet bar that shows ← → ↑ ↓ Space Esc while a card is picked up with the keyboard (decorative; the live region says it aloud). Sits at the bottom of the board's scroll area. */
export interface KanbanKeyHintProps {
  /** What the left / right arrows do ("move column"). */
  column: string;
  /** What the up / down arrows do ("reorder"). */
  reorder: string;
  /** What Space does ("drop"). */
  drop: string;
  /** What Esc does ("cancel"). */
  cancel: string;
  /** The words on the Space and Esc keys. */
  keySpace: string;
  keyEsc: string;
}

const props = defineProps<KanbanKeyHintProps>();
</script>

<template>
  <div :class="styles.hintWrap">
    <div :class="styles.hint" aria-hidden="true">
      <span><KbdKey size="xs" quiet label="←" /><KbdKey size="xs" quiet label="→" /> {{ props.column }}</span>
      <span><KbdKey size="xs" quiet label="↑" /><KbdKey size="xs" quiet label="↓" /> {{ props.reorder }}</span>
      <span><KbdKey size="xs" quiet :label="props.keySpace" /> {{ props.drop }}</span>
      <span><KbdKey size="xs" quiet :label="props.keyEsc" /> {{ props.cancel }}</span>
    </div>
  </div>
</template>
