<script setup lang="ts">
import { computed, useAttrs } from 'vue';
import { clsx } from 'clsx';
import { iconArrowUp } from '@orvain/icons';
import IconBase from '../Icon/IconBase.vue';
import FlatButton from '../FlatButton/FlatButton.vue';
import { useInTableRow } from './tableContext';
import styles from '@orvain/styles/components/TableSortHeader/TableSortHeader.module.css';

/** Sort state of the column; mirrors the `aria-sort` values. */
export type TableSortHeaderSort = 'none' | 'ascending' | 'descending';

/** Weight of the label: `sentence` (default, as authored, 12px semibold) or `overline` (the same size, bold). Never uppercase. */
export type TableSortHeaderLabelCase = 'overline' | 'sentence';

export interface TableSortHeaderProps {
  /** Column label, in sentence case. The `label` slot overrides it. */
  label?: string;
  /** Sort state. Setting it (even `'none'`) makes the column sortable: the label and arrow become a
   *  `<button>` (emits `sort`) and the header gets `aria-sort`. Leave it out for a plain, unsortable header. */
  sort?: TableSortHeaderSort;
  /** `'end'` right-aligns the header and puts the arrow first, for numeric columns. Default `'start'`. */
  align?: 'start' | 'end';
  /** `sentence` draws the label as authored (12px, semibold); `overline` is the bold step. Default `sentence`. */
  labelCase?: TableSortHeaderLabelCase;
  /** Roving-grid hooks, for a header that is one stop of an ARIA grid: when the header is sortable, its `data-*`
   *  attributes (`data-stop`, …) and `tabIndex` go to the inner `<button>` (the focusable element), not the
   *  cell. A header without `sort` keeps them on the cell. */
  tabIndex?: number;
  /** Accessible name of the button when the label is not plain text. Defaults to the label text. */
  buttonLabel?: string;
  /** Renders only the sort button and arrow (no `th` / `columnheader` element), to sit inside a grid's own header cell. Needs `sort`. */
  bare?: boolean;
}

const props = withDefaults(defineProps<TableSortHeaderProps>(), {
  sort: undefined,
  align: 'start',
  label: undefined,
  labelCase: 'sentence',
  tabIndex: undefined,
  buttonLabel: undefined,
  bare: false,
});

defineOptions({ inheritAttrs: false });
const attrs = useAttrs();
/** Sortable: the button is the focusable element, so `data-*` attributes and `tabIndex` belong on it. */
function split(sortable: boolean, tabIndex: number | undefined) {
  const button: Record<string, unknown> = {};
  const cell: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(attrs)) (sortable && k.startsWith('data-') ? button : cell)[k] = v;
  if (tabIndex !== undefined) (sortable ? button : cell).tabindex = tabIndex;
  return { button, cell };
}

const emit = defineEmits<{
  /** Fired when the header button is activated (click, Enter or Space). Cycle the state in the caller. */
  (e: 'sort', event: MouseEvent): void;
}>();

defineSlots<{
  /** Overrides `label`. */
  label?: () => unknown;
}>();

const caseMark = computed(() => (props.labelCase === 'overline' ? 'overline' : undefined));

/** `<th scope="col">` inside `<Table>`, a `role="columnheader"` `<div>` elsewhere. */
const inTableRow = useInTableRow();
</script>

<template>
  <FlatButton
    v-if="bare && sort !== undefined"
    variant="tertiary"
    intent="neutral"
    size="3xs"
    pill
    :left-icon="false"
    :right-icon="false"
    :class="clsx(styles.button, styles.bare, sort !== 'none' && styles.sorted)"
    :aria-label="buttonLabel"
    :data-align="align"
    :data-dir="sort"
    :data-case="caseMark"
    v-bind="{ ...attrs, ...(tabIndex !== undefined ? { tabindex: tabIndex } : {}) }"
    @click="emit('sort', $event)"
  >
    <template v-if="align === 'end'" #swapLeftIcon><span :class="styles.arrow" aria-hidden="true"><IconBase :icon="iconArrowUp" :size="14" /></span></template>
    <template v-else #swapRightIcon><span :class="styles.arrow" aria-hidden="true"><IconBase :icon="iconArrowUp" :size="14" /></span></template>
    <span :class="styles.label"><slot name="label">{{ label }}</slot></span>
  </FlatButton>
  <component :is="inTableRow ? 'th' : 'div'"
    v-else
    role="columnheader"
    :scope="inTableRow ? 'col' : undefined"
    :aria-sort="sort !== undefined ? sort : undefined"
    :class="styles.root"
    :data-align="align"
    :data-sort="sort !== undefined ? sort : undefined"
    :data-case="caseMark"
    v-bind="split(sort !== undefined, tabIndex).cell"
  >
    <FlatButton
      v-if="sort !== undefined"
      variant="tertiary"
      intent="neutral"
      size="3xs"
      pill
      :left-icon="false"
      :right-icon="false"
      :class="clsx(styles.button, sort !== 'none' && styles.sorted)"
      :aria-label="buttonLabel"
      :data-align="align"
      :data-dir="sort"
      :data-case="caseMark"
      v-bind="split(true, tabIndex).button"
      @click="emit('sort', $event)"
    >
      <template v-if="align === 'end'" #swapLeftIcon><span :class="styles.arrow" aria-hidden="true"><IconBase :icon="iconArrowUp" :size="14" /></span></template>
      <template v-else #swapRightIcon><span :class="styles.arrow" aria-hidden="true"><IconBase :icon="iconArrowUp" :size="14" /></span></template>
      <span :class="styles.label"><slot name="label">{{ label }}</slot></span>
    </FlatButton>
    <span v-else :class="styles.label"><slot name="label">{{ label }}</slot></span>
  </component>
</template>
