<script setup lang="ts">
import { computed } from 'vue';
import { clsx } from 'clsx';
import type { IconSource } from '@orvain/icons';
import KeyValueItem from './KeyValueItem.vue';
import styles from '@orvain/styles/components/KeyValueList/KeyValueList.module.css';

/**
 * How a pair is laid out.
 * - `stacked` (default): the label over the value; the pairs sit side by side and wrap, or
 *   fill a grid with `columns`.
 * - `inline`: one row per pair, the label at the start and the value at the end.
 * - `table`: one row per pair, the labels in one column and the values in the next, lined
 *   up across the rows (the label column is as wide as the widest label, or
 *   `--key-value-label-width`).
 */
export type KeyValueListLayout = 'stacked' | 'inline' | 'table';
/** `plain` (default): a regular label in the secondary colour. `eyebrow`: a small bold uppercase label with tracking. */
export type KeyValueListLabelStyle = 'plain' | 'eyebrow';
/**
 * Text sizes (label / value, px).
 * - stacked: `sm` 12/16 over 13.5/18, `md` 13/18 over 15/21, `lg` 13/18 over 20/24
 *   (an `eyebrow` label is 10.5/14, 11/14 at `lg`).
 * - inline and table: label and value the same size, `sm` 12.5/17, `md` 13.5/18, `lg` 14.5/20.
 */
export type KeyValueListSize = 'sm' | 'md' | 'lg';
/** A grid of stacked cells: that many equal columns, or `auto` for one column per pair. */
export type KeyValueListColumns = 2 | 3 | 4 | 'auto';

export interface KeyValueListEntry {
  /** The label (the `<dt>`). */
  label: string;
  /** The value (the `<dd>`). */
  value: string | number;
  /** Glyph before the label. */
  icon?: IconSource | undefined;
  /** Key; defaults to the label. */
  key?: string | undefined;
}

export interface KeyValueListProps {
  /** Default `stacked`. */
  layout?: KeyValueListLayout | undefined;
  /** Label style. Default `plain`. */
  labelStyle?: KeyValueListLabelStyle | undefined;
  /** Text sizes. Default `md`. */
  size?: KeyValueListSize | undefined;
  /** Shows the value above its label (a figure with a caption under it). Stacked layout only. */
  valueFirst?: boolean | undefined;
  /** Lays stacked pairs out in a grid of equal columns (`auto`: one column per pair). */
  columns?: KeyValueListColumns | undefined;
  /** Simple pairs; leave it out to write `KeyValueItem`s in the default slot. */
  items?: readonly KeyValueListEntry[] | undefined;
}

const props = withDefaults(defineProps<KeyValueListProps>(), {
  layout: 'stacked',
  labelStyle: 'plain',
  size: 'md',
  valueFirst: false,
  columns: undefined,
  items: undefined,
});

defineSlots<{
  /** `KeyValueItem`s; mirrors React `children`. */
  default?(): unknown;
}>();

const COLUMNS = { 2: 'cols2', 3: 'cols3', 4: 'cols4', auto: 'colsAuto' } as const;

const rootClass = computed(() =>
  clsx(
    styles.root,
    styles[props.layout],
    styles[props.size],
    props.labelStyle === 'eyebrow' && styles.eyebrow,
    props.valueFirst && styles.valueFirst,
    props.columns != null && styles[COLUMNS[props.columns]],
  ),
);
</script>

<!--
  KeyValueList — a description list (<dl>) of label / value pairs: facts under a card, the
  lines of a bill, the details of a booking. Write the pairs as KeyValueItems, or pass simple
  ones in `items`. Every size and colour reads a --key-value-* property first (see the
  stylesheet), so a block can keep its own type while it shares the list.
-->
<template>
  <dl :class="rootClass">
    <template v-if="items">
      <KeyValueItem v-for="it in items" :key="it.key ?? it.label" :label="it.label" :icon="it.icon">{{ it.value }}</KeyValueItem>
    </template>
    <slot v-else />
  </dl>
</template>
