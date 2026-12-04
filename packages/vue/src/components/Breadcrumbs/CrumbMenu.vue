<script setup lang="ts">
import { nextTick, ref, useId } from 'vue';
import { clsx } from 'clsx';
import { usePresence } from '../../internal/usePresence';
import { floatingClass, useFloating } from '../../internal/useFloating';
import { useDismiss } from '../../internal/useDismiss';
import { useListNavigation } from '../../internal/useListNavigation';
import { DropdownMenuItem } from '../DropdownMenuItem';
import Menu from '../Menu/Menu.vue';
import styles from '@orvain/styles/components/Breadcrumbs/Breadcrumbs.module.css';

/** One row of a crumb's menu: a page to go to. */
export interface CrumbMenuRow {
  label: string;
  href?: string;
  /** Picked (instead of, or before, following `href`). */
  onSelect?: () => void;
}

/**
 * A crumb's menu (WAI-ARIA APG menu button): Enter, Space or the down arrow open it on
 * the first row; the arrows move and wrap, Home and End jump, letters type ahead, Escape
 * closes and returns to the button, Tab closes. The card is Menu; the rows are DropdownMenuItem links.
 */
const props = defineProps<{
  rows: readonly CrumbMenuRow[];
  /** The menu's accessible name. */
  label: string;
}>();

defineSlots<{
  /** The menu button: bind `setRef` as its ref and `attrs` on it. */
  default(p: { setRef: (el: unknown) => void; open: boolean; attrs: Record<string, unknown> }): unknown;
}>();

const open = ref(false);
const menuId = useId();
const menuEl = ref<HTMLDivElement | null>(null);
let triggerEl: HTMLElement | null = null;
/** The Menu card's element. */
function setMenu(card: unknown) {
  menuEl.value = (card as { el?: HTMLDivElement | null } | null)?.el ?? null;
}
const { present } = usePresence(() => open.value, menuEl);
// 4px under the crumb, start-aligned.
useFloating({
  open: () => present.value,
  anchor: () => menuEl.value?.parentElement,
  floating: () => menuEl.value,
  options: () => ({ offset: 4 }),
});
const nav = useListNavigation({
  count: () => props.rows.length,
  getLabel: (i) => props.rows[i]?.label ?? '',
});

function setRef(el: unknown) {
  triggerEl = ((el as { $el?: HTMLElement } | null)?.$el ?? (el as HTMLElement | null)) ?? null;
}
// The rows are components whose root is not one element, so register the row elements
// with the list navigation by hand (its own ref would get the component instance).
function rowProps(i: number) {
  const { ref: _ref, ...rest } = nav.getItemProps(i) as Record<string, unknown>;
  return rest;
}
function registerRows() {
  menuEl.value
    ?.querySelectorAll<HTMLElement>('[role="menuitem"]')
    .forEach((el, i) => (nav.getItemProps(i) as { ref?: (t: unknown) => void }).ref?.(el));
}
async function openMenu() {
  open.value = true;
  await nextTick();
  registerRows();
  // Opening lands on the first row; its onFocus makes it the active one.
  menuEl.value?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
}
function close(returnFocus: boolean) {
  open.value = false;
  if (returnFocus) nextTick(() => triggerEl?.focus());
}
function onRowKeyDown(e: KeyboardEvent) {
  if (nav.onKeyDown(e)) return;
  if (e.key === 'Tab') close(false);
}
useDismiss({
  open,
  ignore: () => [menuEl.value, triggerEl],
  onDismiss: (reason) => close(reason === 'escape'),
});
</script>

<template>
  <slot
    :set-ref="setRef"
    :open="open"
    :attrs="{
      'aria-haspopup': 'menu',
      'aria-expanded': open,
      'aria-controls': open ? menuId : undefined,
      onClick: () => (open ? close(false) : openMenu()),
      onKeydown: (e: KeyboardEvent) => {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          openMenu();
        }
      },
    }"
  />
  <Menu
    v-if="present"
    :id="menuId"
    :ref="setMenu"
    :aria-label="label"
    :class="clsx(floatingClass, styles.menu)"
  >
    <DropdownMenuItem
      v-for="(row, i) in rows"
      :key="`${row.href ?? ''}${row.label}`"
      :label="row.label"
      :href="row.href"
      :row-size="36"
      :show-leading="false"
      :show-checkbox="false"
      v-bind="rowProps(i)"
      @keydown="onRowKeyDown"
      @click="
        () => {
          row.onSelect?.();
          close(true);
        }
      "
    />
  </Menu>
</template>
