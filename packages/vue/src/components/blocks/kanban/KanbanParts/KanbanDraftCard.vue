<script setup lang="ts">
import { useId } from 'vue';
import BareTextArea from '../../../BareTextArea/BareTextArea.vue';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import KanbanCard from '../../../KanbanCard/KanbanCard.vue';
import KbdKey from '../../../KbdKey/KbdKey.vue';
import { VisuallyHidden } from '../../../VisuallyHidden';
import { kanbanModKey } from './modKey';
import styles from '@orvain/styles/components/blocks/kanban/KanbanParts/KanbanParts.module.css';

/**
 * KanbanDraftCard: the card you type a new one into. A Kanban Card (draft) with a title field, a slot
 * for the pickers, the Esc key and an Add button that holds the ⌘↵ shortcut (its corner follows the key's,
 * not a full pill). The board keeps Enter / Escape and blur in its own key handler: pass them as `@keydown` / `@focusout`.
 */
export interface KanbanDraftCardProps {
  /** The column's id, written as `data-tb-draft` for the board's drag and draft code. */
  columnId: string;
  /** The card's name for screen readers ("New task in To do"). */
  label: string;
  title: string;
  /** Placeholder and name of the title field ("Task title"). */
  titlePlaceholder: string;
  /** Enough is typed to add the card. */
  canAdd: boolean;
  /** The Add button's word ("Add"). */
  addLabel: string;
  /** The Add button's name for screen readers ("Add task"). */
  addAriaLabel?: string | undefined;
  /** The key drawn inside the Add button. Default: the platform's modifier and Enter (⌘↵). */
  addKey?: string | undefined;
  /** The word on the Esc key ("Esc"). */
  escLabel: string;
  /** The Esc key's name ("Close draft"). */
  closeLabel: string;
  /** The line next to the keys ("Add another"). */
  tip?: string | undefined;
  /** The keyboard help read once by screen readers; `{mod}` is replaced by the platform's modifier word. */
  help?: string | undefined;
  /** The card is on a tinted board. Default `raised`. */
  surface?: 'raised' | 'tinted' | undefined;
}

const props = withDefaults(defineProps<KanbanDraftCardProps>(), {
  addAriaLabel: undefined,
  addKey: undefined,
  tip: undefined,
  help: undefined,
  surface: 'raised',
});
const emit = defineEmits<{
  /** The title changed (`v-model:title`). */
  'update:title': [title: string];
  /** The title changed. */
  titleChange: [title: string];
  /** The Add button was used; `keepOpen` for the add-another shortcut. */
  add: [keepOpen: boolean];
  close: [];
}>();
defineSlots<{
  /** The pickers (priority, assignee, due, tags) under the title. */
  default?(): unknown;
  /** Replaces `tip`. */
  tip?(): unknown;
}>();
const helpId = useId();
const mod = kanbanModKey();
</script>

<template>
  <KanbanCard draft :surface="props.surface" :data-tb-draft="props.columnId" role="group" :aria-label="props.label">
    <div :class="styles.draftBody">
      <BareTextArea
        :class="styles.draftTitle"
        inherit-font
        inherit-color
        data-tb-draft-title=""
        :min-rows="1"
        :placeholder="props.titlePlaceholder"
        :aria-label="props.titlePlaceholder"
        :aria-describedby="props.help ? helpId : undefined"
        autocomplete="off"
        spellcheck="true"
        :model-value="props.title"
        @value-change="(v: string) => { emit('update:title', v); emit('titleChange', v); }"
      />
      <slot />
      <div :class="styles.draftActions" data-tb-draft-row="">
        <span :class="styles.draftTip" aria-hidden="true" :data-has="props.canAdd ? '' : undefined"><slot name="tip">{{ props.tip }}</slot></span>
        <KbdKey interactive size="xs" :label="props.escLabel" :aria-label="props.closeLabel" aria-keyshortcuts="Escape" @click="emit('close')" />
        <FlatButton
          variant="primary"
          intent="neutral"
          size="2xs"
          :left-icon="false"
          :right-icon="false"
          :aria-disabled="!props.canAdd || undefined"
          aria-keyshortcuts="Enter"
          :aria-label="props.addAriaLabel"
          @click="emit('add', false)"
        >
          {{ props.addLabel }}
          <KbdKey size="xs" surface="ink" :label="props.addKey ?? `${mod.glyph}↵`" :class="styles.addKey" aria-hidden="true" />
        </FlatButton>
      </div>
      <VisuallyHidden v-if="props.help" :id="helpId" as="p">{{ props.help.replace('{mod}', mod.word) }}</VisuallyHidden>
    </div>
  </KanbanCard>
</template>
