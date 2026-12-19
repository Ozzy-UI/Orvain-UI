<script setup lang="ts">
import { clsx } from 'clsx';
import { iconClose } from '@orvain/icons';
import { enDataTables } from '@orvain/utils';
import IconButton from '../../../IconButton/IconButton.vue';
import { useMessages } from '../../../../internal/useMessages';
import { RollText } from '../../../RollText';
import { listRollClass } from '../../lists/ListParts/rollClass';
import parts from '@orvain/styles/components/blocks/tables/TableParts/TableParts.module.css';

export interface TableSelectionBarProps {
  /** How many rows are selected; the bar shows from 1. */
  count: number;
  /** The toolbar's accessible name. */
  label: string;
  /** The word after the count. Default "selected". */
  selectedLabel?: string;
  /** Shows the bar regardless of `count` (it shows from a count of 1 otherwise). */
  open?: boolean;
  /** Drops the clear (x) button (the actions do the job). */
  noClear?: boolean;
  /** Buttons keep their glyph and drop their words: `true` always, `false` never, left out only on a narrow card. */
  iconOnly?: boolean;
}

/** The one ink bar that rises when rows are selected (count, clear, actions). Its buttons are `TableBarButton`s. Internal to the table blocks. */
const props = defineProps<TableSelectionBarProps>();
const emit = defineEmits<{ clear: [] }>();
defineSlots<{ default?(): unknown; /** Replaces the count and its word (a short status such as "Saved"). */ summary?(): unknown; /** The word after the count, as markup. */ selected?(): unknown }>();
const tr = useMessages(enDataTables);
</script>

<template>
  <div :class="clsx(parts.selbar, (props.open ?? props.count > 0) && parts.selbarOn, props.iconOnly === true && parts.barIcons, props.iconOnly === false && parts.barKeep)" role="toolbar" :aria-label="props.label" :inert="(props.open ?? props.count > 0) ? undefined : true">
    <IconButton v-if="!props.noClear" :size="28" look="inverse" shape="round" :icon="iconClose" :aria-label="tr('data.tables.clearSelection')" @click="emit('clear')" />
    <span :class="parts.selCnt">
      <slot name="summary"><RollText look="digits" :class="listRollClass" :value="String(props.count)" /> <slot name="selected">{{ props.selectedLabel ?? tr('data.tables.selectedWord') }}</slot></slot>
    </span>
    <span :class="parts.selSep" aria-hidden="true" />
    <slot />
  </div>
</template>
