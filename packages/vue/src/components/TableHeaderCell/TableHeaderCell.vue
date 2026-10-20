<script setup lang="ts">
import { computed } from 'vue';
import { clsx } from 'clsx';
import { Checkbox, type CheckboxProps } from '../Checkbox';
import IconBase from '../Icon/IconBase.vue';
import type { IconProps } from '../Icon/Icon.vue';
import { iconArrowDown01, iconArrowUp01, iconSortUpDown } from '@orvain/icons';
import { useInTableRow } from '../Table/tableContext';
import styles from '@orvain/styles/components/TableHeaderCell/TableHeaderCell.module.css';

/** Figma "State" axis. */
export type TableHeaderCellState = 'default' | 'disabled' | 'empty';

/** Figma "Border Direction" axis. Each name draws exactly the sides it names
 *  (`'top-right'` = top + right), same as `TableCell`. */
export type TableHeaderCellBorderDirection =
  | 'none-tint'
  | 'none'
  | 'top'
  | 'bottom'
  | 'top-right'
  | 'top-left'
  | 'bottom-right'
  | 'bottom-left'
  | 'full';

/** Sort state of a sortable column (Figma "Sorting Icons [1.0]": Default / Up / Down).
 *  Mirrors the `aria-sort` values. */
export type TableHeaderCellSortDirection = 'none' | 'ascending' | 'descending';

/** Horizontal alignment of the label (e.g. `'end'` for numeric columns,
 *  `'center'` for a centred status pill). */
export type TableCellAlign = 'start' | 'center' | 'end';

export interface TableHeaderCellProps {
  /** Figma "State" axis. Defaults to `'default'`. */
  state?: TableHeaderCellState;
  /** Figma "Border Direction" axis. Defaults to `'none-tint'` (Figma default). */
  borderDirection?: TableHeaderCellBorderDirection;
  /** Figma "editText" — column label. */
  label?: string;
  /** Figma "Checkbox?" — render the leading select-all checkbox. */
  showCheckbox?: boolean;
  /** Figma "Sorting?" — render the trailing sort affordance (double chevron). */
  sorting?: boolean;
  /**
   * Makes the column sortable: the label + icon become a `<button>` (emits
   * `sort`), the cell gets `aria-sort`, and the icon follows the state
   * (chevron up / down when sorted). Leave undefined for a static
   * (decorative) sort icon. Requires `sorting`.
   */
  sortDirection?: TableHeaderCellSortDirection;
  /** Label alignment. Defaults to `'start'`. */
  align?: TableCellAlign;
  /** Accessible label for the select-all checkbox. */
  checkboxAriaLabel?: string;
  /** Passthrough props to wire the select-all `<Checkbox>` (checked, …).
   *  @example <TableHeaderCell :checkbox-props="{ indeterminate: true, brand: true }" /> */
  checkboxProps?: Partial<CheckboxProps>;
  /** Overrides forwarded to the inner `<Icon>`.
   *  @example <TableHeaderCell :icon-props="{ size: 32, strokeWidth: 2 }" /> */
  iconProps?: Partial<IconProps>;
}

const props = withDefaults(defineProps<TableHeaderCellProps>(), {
  state: 'default',
  borderDirection: 'none-tint',
  showCheckbox: true,
  sorting: true,
  align: 'start',
  checkboxAriaLabel: 'Select all rows',
});

defineSlots<{
  /** Overrides `label`. The native tooltip only shows for the string prop. */
  label?: () => unknown;
}>();

const emit = defineEmits<{
  /** Fired when the sort button is activated (click / Enter / Space). */
  (e: 'sort', event: MouseEvent): void;
}>();

/**
 * Physical edges drawn for each Border Direction. Names map literally, like
 * `TableCell`. (Figma's header set draws its four diagonal variants
 * mirrored — "Top + Right" as top + left — which is a naming defect in the
 * Figma file, not the intended look.)
 */
const BORDER_EDGES: Record<
  TableHeaderCellBorderDirection,
  { top?: boolean; right?: boolean; bottom?: boolean; left?: boolean }
> = {
  'none-tint': {},
  none: {},
  top: { top: true },
  bottom: { bottom: true },
  'top-right': { top: true, right: true },
  'top-left': { top: true, left: true },
  'bottom-right': { bottom: true, right: true },
  'bottom-left': { bottom: true, left: true },
  full: { top: true, right: true, bottom: true, left: true },
};

/**
 * Sort glyph per state. Unsorted = Figma's own header-cell glyph "Icons/sort"
 * (16×16, 1px stroke, node 4930:11304). Sorted = Figma "Sorting Icons [1.0]"
 * (4930:11311) Up / Down flat chevrons, the same glyphs `SortIcon` uses,
 * scaled into the 16px slot.
 */
const SORT_ICON = {
  none: iconSortUpDown,
  ascending: iconArrowUp01,
  descending: iconArrowDown01,
} as const;

/** `<th scope="col">` inside `<Table>`, a `role="columnheader"` `<div>` elsewhere. */
const inTableRow = useInTableRow();

const isEmpty = computed(() => props.state === 'empty');
const isDisabled = computed(() => props.state === 'disabled');
const isSortable = computed(
  () => props.sorting && props.sortDirection !== undefined && !isEmpty.value,
);
const edges = computed(() => BORDER_EDGES[props.borderDirection]);
const sortIcon = computed(() => SORT_ICON[props.sortDirection ?? 'none']);

const rootClass = computed(() =>
  clsx(
    styles.root,
    props.borderDirection === 'none-tint' && styles.tint,
    isDisabled.value && styles.disabled,
    isEmpty.value && styles.empty,
  ),
);
</script>

<template>
  <component
    :is="inTableRow ? 'th' : 'div'"
    role="columnheader"
    :scope="inTableRow ? 'col' : undefined"
    :aria-sort="isSortable ? sortDirection : undefined"
    :class="rootClass"
    :aria-disabled="isDisabled || undefined"
    :data-state="state"
    :data-align="align"
    :data-border-direction="borderDirection"
    :data-border-top="edges.top || undefined"
    :data-border-right="edges.right || undefined"
    :data-border-bottom="edges.bottom || undefined"
    :data-border-left="edges.left || undefined"
  >
    <!-- An empty column header still names its column (e.g. "Actions"). -->
    <span v-if="isEmpty && (label != null || $slots.label)" :class="styles.srOnly"><slot name="label">{{ label }}</slot></span>
    <template v-if="!isEmpty">
      <Checkbox
        v-if="showCheckbox"
        :aria-label="checkboxAriaLabel"
        :disabled="isDisabled"
        v-bind="checkboxProps"
      />
      <span :class="styles.label">
        <button
          v-if="isSortable"
          type="button"
          :class="styles.sortButton"
          :disabled="isDisabled"
          @click="emit('sort', $event)"
        >
          <span :class="styles.labelText" :title="label"><slot name="label">{{ label }}</slot></span>
          <span v-if="sorting" :class="styles.sortIcon" aria-hidden="true">
            <IconBase :icon="sortIcon" :size="16" v-bind="iconProps ?? {}" />
          </span>
        </button>
        <template v-else>
          <span :class="styles.labelText" :title="label"><slot name="label">{{ label }}</slot></span>
          <span v-if="sorting" :class="styles.sortIcon" aria-hidden="true">
            <IconBase :icon="sortIcon" :size="16" v-bind="iconProps ?? {}" />
          </span>
        </template>
      </span>
    </template>
  </component>
</template>
