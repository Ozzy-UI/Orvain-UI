<script setup lang="ts">
import { computed, nextTick, ref, useId, watch } from 'vue';
import FlatTertiaryButton from '../FlatTertiaryButton/FlatTertiaryButton.vue';
import { useDismiss } from '../../internal/useDismiss';
import { floatingClass, useFloating } from '../../internal/useFloating';
import { useListNavigation } from '../../internal/useListNavigation';
import styles from '@orvain/styles/components/Navbar/Navbar.module.css';

/** One row of a Navbar menu: a link (`href`) or an action (`onSelect`). */
export interface NavbarMenuItem {
  label: string;
  href?: string;
  onSelect?: () => void;
}

/** Bindings the menu hands to its trigger (`v-bind` them onto the button). */
export interface NavbarMenuTriggerProps {
  id: string;
  'aria-haspopup': 'menu';
  'aria-expanded': boolean;
  'aria-controls': string | undefined;
  onClick: () => void;
  onKeydown: (e: KeyboardEvent) => void;
}

export interface NavbarMenuProps {
  items: NavbarMenuItem[];
  open: boolean;
  /** Wrapper element (an `<li>` in the menus row, a `<div>` for the account). */
  as?: 'li' | 'div';
  /** Edge of the button the panel lines up with. Defaults to `start`. */
  align?: 'start' | 'end';
}

const props = withDefaults(defineProps<NavbarMenuProps>(), { as: 'li', align: 'start' });
const emit = defineEmits<{ 'update:open': [open: boolean]; openChange: [open: boolean] }>();
defineSlots<{ trigger(props: NavbarMenuTriggerProps): unknown }>();

/*
 * WAI-ARIA APG menu button: Enter / Space / ArrowDown open on the first item,
 * ArrowUp on the last; ArrowUp / ArrowDown / Home / End move inside the menu;
 * Escape closes and returns focus to the button; Tab or a click outside closes.
 */
const uid = useId();
const triggerId = `${uid}-trigger`;
const menuId = `${uid}-menu`;
const rootRef = ref<HTMLElement | null>(null);
const panelRef = ref<HTMLUListElement | null>(null);
// 8px under the button, in the top layer.
useFloating({
  open: () => props.open,
  anchor: () => rootRef.value,
  floating: () => panelRef.value,
  options: () => ({ offset: 8, align: props.align }),
});
let focusOnOpen: 'first' | 'last' = 'first';

const nav = useListNavigation({
  count: () => props.items.length,
  getLabel: (i) => props.items[i]?.label ?? '',
});
const focusTrigger = () => rootRef.value?.querySelector<HTMLElement>(`[id="${triggerId}"]`)?.focus();
const setOpen = (v: boolean) => {
  emit('update:open', v);
  emit('openChange', v);
};

watch(
  () => props.open,
  async (isOpen) => {
    if (!isOpen) return;
    await nextTick();
    // The landing item's onFocus makes it the active one.
    const list = rootRef.value?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [];
    (focusOnOpen === 'last' ? list[list.length - 1] : list[0])?.focus();
  },
);

// Escape returns focus to the button when it was inside the menu button; a
// press outside leaves it where the user put it.
useDismiss({
  open: () => props.open,
  ignore: [rootRef],
  onDismiss: (reason) => {
    const refocus = reason === 'escape' && !!rootRef.value?.contains(document.activeElement);
    setOpen(false);
    if (refocus) focusTrigger();
  },
});

function openAt(where: 'first' | 'last') {
  focusOnOpen = where;
  setOpen(true);
}

function onTriggerKeydown(e: KeyboardEvent) {
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault();
    openAt(e.key === 'ArrowUp' ? 'last' : 'first');
  }
}

const triggerProps = computed<NavbarMenuTriggerProps>(() => ({
  id: triggerId,
  'aria-haspopup': 'menu',
  'aria-expanded': props.open,
  'aria-controls': props.open ? menuId : undefined,
  onClick: () => (props.open ? setOpen(false) : openAt('first')),
  onKeydown: onTriggerKeydown,
}));

// On each item (not the menu): focus always sits on an item (roving tabindex).
function onMenuKeydown(e: KeyboardEvent) {
  if (nav.onKeyDown(e)) return;
  if (e.key === 'Tab') setOpen(false);
}

function select(item: NavbarMenuItem) {
  item.onSelect?.();
  setOpen(false);
  if (!item.href) focusTrigger();
}
</script>

<template>
  <component :is="as" ref="rootRef" :class="styles.menuRoot">
    <slot name="trigger" v-bind="triggerProps" />
    <ul
      v-if="open"
      :id="menuId"
      ref="panelRef"
      role="menu"
      :aria-labelledby="triggerId"
      :class="[floatingClass, styles.panel]"
    >
      <li v-for="(item, i) in items" :key="item.label" role="none">
        <FlatTertiaryButton
          :as="item.href ? 'a' : 'button'"
          :href="item.href"
          size="sm"
          role="menuitem"
          v-bind="nav.getItemProps(i)"
          :label="item.label"
          :left-icon="false"
          :right-icon="false"
          :class="styles.menuItem"
          @click="select(item)"
          @keydown="onMenuKeydown"
        />
      </li>
    </ul>
  </component>
</template>
