<script setup lang="ts">
import { computed, provide, ref, toRef } from 'vue';
import type { Component, VNode } from 'vue';
import { clsx } from 'clsx';
import type { IconSource } from '@orvain/icons';
import KeyValueItem from './KeyValueItem.vue';
import { KeyValueRender, isEmptyValue, type KeyValueContent } from './KeyValueRender';
import { KEY_VALUE_LIST_CONTEXT } from './context';
import styles from '@orvain/styles/components/KeyValueList/KeyValueList.module.css';

/**
 * How a pair is laid out.
 * - `stacked` (default): the label over the value; the pairs sit side by side and wrap, or
 *   fill a grid with `columns`.
 * - `inline`: one row per pair, the labels in one column (as wide as the longest label, at most
 *   40%, one line with an ellipsis and the full text on hover) and the values in the next, all
 *   starting at the same edge.
 * - `table`: one row per pair, the labels in one column and the values in the next, lined
 *   up across the rows (the label column is as wide as the widest label, or
 *   `--key-value-label-width`).
 */
export type KeyValueListLayout = 'stacked' | 'inline' | 'table';
/**
 * Text sizes (label / value, px).
 * - stacked: `sm` xs over sm, `md` xs over sm, `lg` xs over xl, `xl` a regular xs label over a
 *   semi-bold 2xl figure (tight tracking, tabular numerals).
 * - inline and table: label and value the same size, `sm` xs, `md` sm, `lg` sm; `xl` = `lg`.
 */
export type KeyValueListSize = 'sm' | 'md' | 'lg' | 'xl';
/** A grid of stacked cells: that many equal columns, or `auto` for one column per pair. */
export type KeyValueListColumns = 2 | 3 | 4 | 'auto';

export interface KeyValueListEntry {
  /** The label (the `<dt>`): text, a VNode or a component (or the list's `label` slot). */
  label: KeyValueContent;
  /** The value (the `<dd>`): text, a number, a VNode or a component (or the list's `value` slot); null, undefined or '' shows the empty placeholder. */
  value?: KeyValueContent | null | undefined;
  /** Glyph before the label. */
  icon?: IconSource | undefined;
  /** Key; defaults to the label when it is a string, else the index. */
  key?: string | undefined;
}

export interface KeyValueListProps {
  /** Default `stacked`. */
  layout?: KeyValueListLayout | undefined;
  /** Text sizes. Default `md`. */
  size?: KeyValueListSize | undefined;
  /** Shows the value above its label (a figure with a caption under it). Stacked layout only. */
  valueFirst?: boolean | undefined;
  /** Lays stacked pairs out in a grid of equal columns (`auto`: one column per pair). */
  columns?: KeyValueListColumns | undefined;
  /** Draws a Skeleton text line in place of every value and sets `aria-busy`. */
  loading?: boolean | undefined;
  /** What an empty value (null, undefined or '') shows. Default "—". */
  emptyValue?: string | number | VNode | Component | undefined;
  /** Simple pairs; leave it out to write `KeyValueItem`s in the default slot. */
  items?: readonly KeyValueListEntry[] | undefined;
}

const props = withDefaults(defineProps<KeyValueListProps>(), {
  layout: 'stacked',
  size: 'md',
  valueFirst: false,
  columns: undefined,
  loading: false,
  emptyValue: '—',
  items: undefined,
});

defineSlots<{
  /** `KeyValueItem`s; mirrors React `children`. */
  default?(): unknown;
  /** Rich label of an `items` entry. */
  label?(props: { item: KeyValueListEntry }): unknown;
  /** Rich value of an `items` entry. */
  value?(props: { item: KeyValueListEntry }): unknown;
}>();

provide(KEY_VALUE_LIST_CONTEXT, { loading: toRef(props, 'loading') as never, emptyValue: toRef(props, 'emptyValue') as never,
  truncateLabels: computed(() => props.layout === 'inline'),
});

const el = ref<HTMLDListElement | null>(null);
/** The root `<dl>` (the Vue twin of the React ref). */
defineExpose({ el });

const COLUMNS = { 2: 'cols2', 3: 'cols3', 4: 'cols4', auto: 'colsAuto' } as const;

const rootClass = computed(() =>
  clsx(
    styles.root,
    styles[props.layout],
    styles[props.size],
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
  <dl ref="el" :class="rootClass" :aria-busy="loading ? 'true' : undefined">
    <template v-if="items">
      <KeyValueItem v-for="(it, i) in items" :key="it.key ?? (typeof it.label === 'string' ? it.label : i)" :icon="it.icon">
        <template #label>
          <slot name="label" :item="it"><KeyValueRender :content="it.label" /></slot>
        </template>
        <template v-if="$slots.value || !isEmptyValue(it.value)" #default>
          <slot name="value" :item="it"><KeyValueRender :content="it.value" /></slot>
        </template>
      </KeyValueItem>
    </template>
    <slot v-else />
  </dl>
</template>
