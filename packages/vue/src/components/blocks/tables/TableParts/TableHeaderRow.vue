<script setup lang="ts">
import { clsx } from 'clsx';

import { enDataTables, tableAriaSort, type TableSort } from '@orvain/utils';
import TableSortHeader from '../../../TableSortHeader/TableSortHeader.vue';
import { useMessages } from '../../../../internal/useMessages';
import TableCheck from './TableCheck.vue';
import parts from '@orvain/styles/components/blocks/tables/TableParts/TableParts.module.css';
import { VisuallyHidden } from '../../../VisuallyHidden';

export interface HeaderCol {
  key: string;
  label: string;
  sort?: boolean;
  passive?: boolean;
  act?: boolean;
  /** Align the header (and its sort arrow) to the end of the cell, for numbers and the like. */
  end?: boolean;
  /** The key that `sort` and `aria-sort` use when it differs from `key`. */
  sortKey?: string;
  /** Your own class on the cell. */
  className?: string;
}

/** The grid's header row: a select-all box and one (sortable) header per column. Internal to the table blocks. */
const props = withDefaults(
  defineProps<{
    cols: HeaderCol[];
    sort: TableSort | null;
    /** The select-all box's state; not needed with `check: false`. */
    tri?: boolean | 'mixed';
    /** The select-all column. Default `true`; `false` leaves it out for a table without selection. */
    check?: boolean;
    /** The select-all box's accessible name. Default "Select all shown rows". */
    selectAllLabel?: string;
    /** The select-all box and the sort buttons stay in the tab order (a table that is not a roving grid). */
    tabbable?: boolean;
    /** Your own class on the select-all box. */
    checkClassName?: string;
    /** Your own class on the row. */
    className?: string;
  }>(),
  { check: true, tabbable: false, tri: false },
);
const emit = defineEmits<{ sort: [key: string, label: string]; toggleAll: [] }>();
const tr = useMessages(enDataTables);
</script>

<template>
  <div :class="clsx(parts.gr, parts.grHead, props.className)" role="row" data-row="__hd">
    <div v-if="props.check" :class="clsx(parts.c, parts.cCb)" role="columnheader">
      <TableCheck :checked="props.tri" :label="props.selectAllLabel ?? tr('data.tables.selectAllShownRows')" :class="props.checkClassName" :stop="!props.tabbable" :tab-index="props.tabbable ? 0 : -1" @toggle="emit('toggleAll')" />
    </div>
    <div v-for="c in props.cols" :key="c.key" :class="clsx(parts.c, c.passive && parts.passive, c.act && parts.act, c.end && parts.cEnd, c.className)" role="columnheader" :aria-sort="c.sort ? tableAriaSort(props.sort, c.sortKey ?? c.key) : undefined">
      <TableSortHeader v-if="c.sort" bare :label="c.label" :sort="props.sort?.key === (c.sortKey ?? c.key) ? (props.sort.dir === 'desc' ? 'descending' : 'ascending') : 'none'" :align="c.end ? 'end' : 'start'" :data-stop="props.tabbable ? undefined : ''" :data-sort="c.sortKey ?? c.key" :tab-index="props.tabbable ? undefined : -1" @sort="emit('sort', c.sortKey ?? c.key, c.label)" />
      <span v-else-if="c.label" :class="parts.hl">{{ c.label }}</span>
      <VisuallyHidden v-else>{{ tr('data.tables.actions') }}</VisuallyHidden>
    </div>
  </div>
</template>
