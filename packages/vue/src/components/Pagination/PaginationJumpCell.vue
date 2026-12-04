<script setup lang="ts">
import { iconChevronDown } from '@orvain/icons';
import IconBase from '../Icon/IconBase.vue';
import styles from '@orvain/styles/components/Pagination/Pagination.module.css';

/** `cell` (default): a page cell on the quiet tint. `field`: a field box. `capsule`: the round label inside a pill pager. */
export type PaginationJumpCellLook = 'cell' | 'field' | 'capsule';

export interface PaginationJumpCellProps {
  /** Default `cell`. */
  look?: PaginationJumpCellLook | undefined;
  /** Draw the chevron after the content (default true). It turns over while `aria-expanded` is true. */
  chevron?: boolean | undefined;
}

/**
 * PaginationJumpCell — the pager's "jump" cell: a button that shows a value (the page, the rows per page)
 * and opens a list to pick another. It only draws the trigger; the owner supplies the list and the
 * combobox attributes (`role`, `aria-expanded`, `aria-controls`).
 */
withDefaults(defineProps<PaginationJumpCellProps>(), { look: 'cell', chevron: true });
defineSlots<{ default?: () => unknown }>();
</script>

<template>
  <button type="button" :class="[look === 'field' ? styles.plainFld : styles.plainItem, styles.plainJump, look === 'field' && styles.plainJumpField, look === 'capsule' && styles.plainJumpCapsule]">
    <slot />
    <IconBase v-if="chevron" :icon="iconChevronDown" :class="[styles.plainIcon, styles.plainJumpIcon]" />
  </button>
</template>
