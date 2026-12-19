<script setup lang="ts">
import { computed, nextTick, ref, useId, type Component, type VNode } from 'vue';
import { clsx } from 'clsx';
import EmptyState from '../blocks/state/EmptyState/EmptyState.vue';
import { enNavigationBreadcrumbs, focusQuietly } from '@orvain/utils';
import { useMessages } from '../../internal/useMessages';
import { usePresence } from '../../internal/usePresence';
import { floatingClass, useFloating } from '../../internal/useFloating';
import { useDismiss } from '../../internal/useDismiss';
import { useListNavigation } from '../../internal/useListNavigation';
import { DropdownMenuItem } from '../DropdownMenuItem';
import Menu from '../Menu/Menu.vue';
import { SearchField } from '../SearchField';
import { Text } from '../Text';
import styles from '@orvain/styles/components/Breadcrumbs/Breadcrumbs.module.css';

/** One row of a crumb's menu: a page to go to. */
export interface CrumbMenuRow {
  label: string;
  href?: string;
  /** Picked (instead of, or before, following `href`). */
  onSelect?: () => void;
  /** What leads the row: an avatar, a file icon, a page glyph… (a component, a render function or a vnode). */
  leading?: Component | VNode;
  /** A second muted line under the label. */
  secondLine?: string;
  /** The current choice (single selection). Giving `checked` on any row makes the menu a
   *  choice menu: every row is a `menuitemradio` with a trailing check on the picked one. */
  checked?: boolean;
  /** Tree depth: indents the row by this many levels (the Folded tree's rows). */
  indent?: number;
}

/** What the menu button gets (slot props): bind `setRef` as its ref and `attrs` on it. */
export interface CrumbMenuTrigger {
  setRef: (el: unknown) => void;
  open: boolean;
  attrs: Record<string, unknown>;
}

export interface CrumbMenuProps {
  rows: readonly CrumbMenuRow[];
  /** The menu's accessible name. */
  label: string;
  /** A group heading above the rows, in normal case (not uppercase). */
  heading?: string;
  /** A search field on top that filters the rows by label. Default off. */
  search?: boolean;
  /** The search field's placeholder and accessible name. Default: the localized "Search". */
  searchLabel?: string;
  /** The line shown when the search matches no row. Default: the localized "No results". */
  emptyLabel?: string;
  /** A fixed card width: a number is px, a string any CSS length. Unset hugs the rows. */
  width?: number | string;
}

/**
 * A crumb's menu (WAI-ARIA APG menu button): Enter, Space or the down arrow open it on
 * the first row; the arrows move and wrap, Home and End jump, letters type ahead, Escape
 * closes and returns to the button, Tab closes. The card is Menu; the rows are DropdownMenuItem links.
 */
const props = withDefaults(defineProps<CrumbMenuProps>(), {
  heading: undefined,
  search: false,
  searchLabel: undefined,
  emptyLabel: undefined,
  width: undefined,
});

defineSlots<{
  /** The menu button: bind `setRef` as its ref and `attrs` on it. */
  default(p: CrumbMenuTrigger): unknown;
}>();

const t = useMessages(enNavigationBreadcrumbs);
const searchText = computed(() => props.searchLabel ?? t('navigation.breadcrumbs.search'));
// The same wording as every searchable menu: "No results for “…”".
const emptyText = computed(() => {
  if (props.emptyLabel != null) return props.emptyLabel;
  const q = query.value.trim();
  return q ? t('navigation.breadcrumbs.noResultsFor', { query: q }) : t('navigation.breadcrumbs.noResults');
});
const open = ref(false);
const menuId = useId();
const menuEl = ref<HTMLDivElement | null>(null);
let triggerEl: HTMLElement | null = null;
/** The Menu card's element. */
function setMenu(card: unknown) {
  menuEl.value = (card as { el?: HTMLDivElement | null } | null)?.el ?? null;
}
const { present } = usePresence(() => open.value, menuEl);
/** The pill the menu opens under: the crumb's group (`data-crumb-group`), else the trigger itself.
 *  Its own rect, so the menu sits 4px under the pill on one line and when the trail wraps. */
function menuAnchor(trigger: HTMLElement | null): HTMLElement | null {
  return trigger?.closest<HTMLElement>('[data-crumb-group]') ?? trigger;
}
// 4px under the crumb's pill, start-aligned.
useFloating({
  open: () => present.value,
  anchor: () => menuAnchor(triggerEl),
  floating: () => menuEl.value,
  options: () => ({ offset: 4 }),
});
const query = ref('');
const shown = computed(() => {
  const needle = query.value.trim().toLowerCase();
  return needle ? props.rows.filter((r) => r.label.toLowerCase().includes(needle)) : props.rows;
});
const choice = computed(() => props.rows.some((r) => r.checked !== undefined));
const nav = useListNavigation({
  count: () => shown.value.length,
  getLabel: (i) => shown.value[i]?.label ?? '',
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
    ?.querySelectorAll<HTMLElement>('[role^="menuitem"]')
    .forEach((el, i) => (nav.getItemProps(i) as { ref?: (t: unknown) => void }).ref?.(el));
}
async function openMenu() {
  open.value = true;
  await nextTick();
  registerRows();
  // Opening lands on the first row; its onFocus makes it the active one.
  focusQuietly(
    props.search
      ? menuEl.value?.querySelector<HTMLElement>('input')
      : menuEl.value?.querySelector<HTMLElement>('[role^="menuitem"]'),
  );
}
function close(returnFocus: boolean) {
  open.value = false;
  query.value = '';
  if (returnFocus) nextTick(() => triggerEl?.focus());
}
function onSearchKeyDown(e: KeyboardEvent) {
  if (e.key === 'ArrowDown' && shown.value.length > 0) {
    e.preventDefault();
    nextTick(registerRows).then(() => focusQuietly(menuEl.value?.querySelector<HTMLElement>('[role^="menuitem"]')));
  } else if (e.key === 'Tab') close(false);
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
    :width="width"
    :class="clsx(floatingClass, styles.menu)"
  >
    <div v-if="search" :class="styles.menuSearch">
      <SearchField
        v-model="query"
        :size="40"
        hide-action-button
        :placeholder="searchText"
        :aria-label="searchText"
        @keydown="onSearchKeyDown"
      />
    </div>
    <div v-if="heading != null" :class="styles.menuHeading">
      <Text :size="12" weight="semiBold" tone="muted" :leading="16">{{ heading }}</Text>
    </div>
    <DropdownMenuItem
      v-for="(row, i) in shown"
      :key="`${row.href ?? ''}${row.label}`"
      :label="row.label"
      :href="row.href"
      :row-size="choice || row.secondLine != null ? 44 : 36"
      :show-leading="row.leading != null"
      :show-checkbox="false"
      :second-line="row.secondLine"
      :selection="choice ? 'single' : undefined"
      :checked="choice ? !!row.checked : undefined"
      :class="row.indent ? styles.menuIndent : undefined"
      :style="row.indent ? { '--crumb-indent': row.indent } : undefined"
      v-bind="rowProps(i)"
      @keydown="onRowKeyDown"
      @click="
        () => {
          row.onSelect?.();
          close(true);
        }
      "
    >
      <template v-if="row.leading" #leading><component :is="row.leading" /></template>
    </DropdownMenuItem>
    <EmptyState v-if="shown.length === 0" compact :title="emptyText" />
  </Menu>
</template>
