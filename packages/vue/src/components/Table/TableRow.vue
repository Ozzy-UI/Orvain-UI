<script setup lang="ts">
import { computed, provide } from 'vue';
import { clsx } from 'clsx';
import { TABLE_ROW_KEY, useInTable } from './tableContext';
import styles from '@orvain/styles/components/Table/Table.module.css';

export interface TableRowProps {
  /** Header band row — rounds + clips the top corners (Figma node 8481:3823). */
  header?: boolean;
  /** Row selection state, exposed as `data-selected` (visual only). Selected
   *  rows paint the brand-subtle surface (#EBF2FF); hover still stacks on top.
   *  `aria-selected` is not valid on a row of a static `role="table"`, so
   *  convey selection through the row's checkbox (its checked state). */
  selected?: boolean;
}

const props = withDefaults(defineProps<TableRowProps>(), {
  header: false,
  selected: undefined,
});

defineSlots<{
  /** The row's cells. */
  default?: () => unknown;
}>();

/** A `<tr>` inside `<Table>`, a `role="row"` `<div>` elsewhere. */
const inTable = useInTable();
provide(TABLE_ROW_KEY, inTable);

const rowClass = computed(() =>
  clsx(styles.row, props.header && styles.headerRow),
);
</script>

<!-- Body rows paint Figma's Hover overlay on pointer hover (Table.module.css). -->
<template>
  <component
    :is="inTable ? 'tr' : 'div'"
    role="row"
    :data-selected="selected || undefined"
    :class="rowClass"
  >
    <slot />
  </component>
</template>
