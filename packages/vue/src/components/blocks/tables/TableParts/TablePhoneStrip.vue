<script setup lang="ts">
import { enDataTables } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import TableCheck from './TableCheck.vue';
import parts from '@orvain/styles/components/blocks/tables/TableParts/TableParts.module.css';

/** The select-all strip that stands in for the header once the table is a list of cards. */
const props = defineProps<{
  tri: boolean | 'mixed';
  shown: number;
  /** The box's accessible name. Default "Select all shown rows". */
  selectAllLabel?: string;
  /** The word after the count. Default "shown". */
  countLabel?: string;
}>();
const emit = defineEmits<{ toggleAll: [] }>();
const tr = useMessages(enDataTables);
</script>

<template>
  <div :class="parts.psel">
    <TableCheck :checked="props.tri" :label="props.selectAllLabel ?? tr('data.tables.selectAllShownRows')" :stop="false" :tab-index="0" @toggle="emit('toggleAll')" />
    <span>{{ tr('data.tables.selectAll') }}</span>
    <span :class="parts.pcount">{{ props.shown }} {{ props.countLabel ?? tr('data.tables.shownWord') }}</span>
  </div>
</template>
