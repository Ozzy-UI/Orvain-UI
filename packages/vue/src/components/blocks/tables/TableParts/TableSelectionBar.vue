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
  /** Buttons keep their glyph and drop their words: `true` always, `false` never, left out only on a narrow card. */
  iconOnly?: boolean;
}

/** The one ink bar that rises when rows are selected (count, clear, actions). Its buttons are `TableBarButton`s. Internal to the table blocks. */
const props = defineProps<TableSelectionBarProps>();
const emit = defineEmits<{ clear: [] }>();
defineSlots<{ default?(): unknown }>();
const tr = useMessages(enDataTables);
</script>

<template>
  <div :class="clsx(parts.selbar, props.count > 0 && parts.selbarOn, props.iconOnly === true && parts.barIcons, props.iconOnly === false && parts.barKeep)" role="toolbar" :aria-label="props.label" :inert="props.count === 0 ? true : undefined">
    <IconButton :size="28" look="inverse" shape="round" :icon="iconClose" :aria-label="tr('data.tables.clearSelection')" @click="emit('clear')" />
    <span :class="parts.selCnt"><RollText look="digits" :class="listRollClass" :value="String(props.count)" /> {{ props.selectedLabel ?? tr('data.tables.selectedWord') }}</span>
    <span :class="parts.selSep" aria-hidden="true" />
    <slot />
  </div>
</template>
