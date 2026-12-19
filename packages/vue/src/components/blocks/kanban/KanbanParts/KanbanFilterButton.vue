<script setup lang="ts">
import { iconChevronDown } from '@orvain/icons';
import Badge from '../../../Badge/Badge.vue';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import IconBase from '../../../Icon/IconBase.vue';
import KanbanMenu from './KanbanMenu.vue';
import type { KanbanMenuItem } from './types';
import styles from '@orvain/styles/components/blocks/kanban/KanbanParts/KanbanParts.module.css';

/** KanbanFilterButton: a pill Flat Button (normal case, a soft count Badge) that opens a Kanban Menu. Put a few in a `kanbanFilterRowClass` row; on a phone the row scrolls sideways. */
export interface KanbanFilterButtonProps {
  /** The words on the button ("Assignee"). */
  label: string;
  /** How many choices are on. Shown as a soft Badge when above 0. */
  count?: number | undefined;
  /** The button's name for screen readers, e.g. "Assignee, 2 selected". Default: `label`. */
  buttonLabel?: string | undefined;
  open: boolean;
  /** The menu's name for screen readers. Default: `label`. */
  menuLabel?: string | undefined;
  heading?: string | undefined;
  items: KanbanMenuItem[];
  align?: 'start' | 'end' | undefined;
}

const props = withDefaults(defineProps<KanbanFilterButtonProps>(), {
  count: 0,
  buttonLabel: undefined,
  menuLabel: undefined,
  heading: undefined,
  align: 'start',
});
const emit = defineEmits<{ 'update:open': [open: boolean]; openChange: [open: boolean] }>();
defineSlots<{
  /** A glyph before the words. */
  icon?(): unknown;
}>();
const setOpen = (o: boolean) => {
  emit('update:open', o);
  emit('openChange', o);
};
</script>

<template>
  <KanbanMenu
    :open="props.open"
    :label="props.menuLabel ?? props.label"
    :heading="props.heading"
    :items="props.items"
    :align="props.align"
    @update:open="setOpen"
  >
    <template #trigger>
      <FlatButton
        pill
        variant="tertiary"
        intent="neutral"
        size="xs"
        :left-icon="false"
        :right-icon="false"
        :aria-label="props.buttonLabel ?? props.label"
        @click="setOpen(!props.open)"
      >
        <template v-if="$slots.icon" #swapLeftIcon><slot name="icon" /></template>
        <template #swapRightIcon><IconBase :icon="iconChevronDown" :size="14" :stroke-width="1.6" :class="styles.filterChevron" /></template>
        {{ props.label }}
        <Badge v-if="props.count > 0" appearance="soft" intent="neutral" size="2xs" pill>{{ props.count }}</Badge>
      </FlatButton>
    </template>
  </KanbanMenu>
</template>
