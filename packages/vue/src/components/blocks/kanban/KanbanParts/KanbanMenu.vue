<script setup lang="ts">
import { computed, nextTick, onMounted, onUpdated, ref, watch } from 'vue';
import { focusMenuItem, focusQuietly, handleMenuKeydown, setMenuRovingItem } from '@orvain/utils';
import DropdownMenuItem from '../../../DropdownMenuItem/DropdownMenuItem.vue';
import Menu from '../../../Menu/Menu.vue';
import MenuSeparator from '../../../Menu/MenuSeparator.vue';
import { useDismiss } from '../../../../internal/useDismiss';
import { floatingClass, useFloating } from '../../../../internal/useFloating';
import { useIsClient } from '../../../../internal/useIsClient';
import { KanbanRender } from './KanbanRender';
import type { KanbanMenuItem } from './types';
import styles from '@orvain/styles/components/blocks/kanban/KanbanParts/KanbanParts.module.css';

/**
 * KanbanMenu: the board's menus. The shared Menu card (padding 8, radius 24, a hairline and the one
 * floating shadow) with DropdownMenuItem rows, placed under its button by `useFloating` (it flips
 * and shifts at the edges). APG menu keys: Arrow keys, Home/End and typeahead move, Enter/Space pick,
 * Escape or Tab close. Groups are split by the Menu's group gap.
 */
export interface KanbanMenuProps {
  open: boolean;
  /** The menu's name for screen readers. */
  label: string;
  /** A normal-case heading at the top of the menu. */
  heading?: string | undefined;
  items: KanbanMenuItem[];
  /** Which edge of the button the menu lines up with. Default `start`. */
  align?: 'start' | 'end' | undefined;
}

const props = withDefaults(defineProps<KanbanMenuProps>(), { heading: undefined, align: 'start' });
const emit = defineEmits<{ 'update:open': [open: boolean]; openChange: [open: boolean] }>();
defineSlots<{
  /** The button that opens the menu. */
  trigger(): unknown;
}>();

const FOCUSABLE = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
const client = useIsClient();
const wrapRef = ref<HTMLSpanElement | null>(null);
const card = ref<InstanceType<typeof Menu> | null>(null);
const menuEl = computed<HTMLElement | null>(() => card.value?.el ?? null);
const triggerEl = () => wrapRef.value?.querySelector<HTMLElement>(FOCUSABLE) ?? null;
const focusTrigger = () => triggerEl()?.focus();
const setOpen = (o: boolean) => {
  emit('update:open', o);
  emit('openChange', o);
};

useFloating({
  open: () => client.value && props.open,
  anchor: triggerEl,
  floating: () => menuEl.value,
  options: () => ({ side: 'bottom', align: props.align, offset: 6, flip: true, shift: true }),
});
useDismiss({
  open: () => props.open,
  ignore: [wrapRef, menuEl],
  onDismiss: (reason) => {
    setOpen(false);
    if (reason === 'escape') focusTrigger();
  },
});

// The trigger says it opens a menu and whether it is open.
const markTrigger = () => {
  const el = triggerEl();
  if (!el) return;
  el.setAttribute('aria-haspopup', 'menu');
  el.setAttribute('aria-expanded', String(props.open));
};
onMounted(markTrigger);
onUpdated(() => {
  markTrigger();
  if (props.open && menuEl.value) setMenuRovingItem(menuEl.value);
});

// Roving focus; focus enters the menu when it was opened from its button.
watch(
  menuEl,
  async (menu) => {
    if (!menu) return;
    await nextTick();
    const stop = setMenuRovingItem(menu);
    if (wrapRef.value?.contains(document.activeElement)) focusQuietly(stop, { preventScroll: true });
  },
  { flush: 'post' },
);

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Tab') {
    setOpen(false);
    return;
  }
  if (menuEl.value) handleMenuKeydown(e, menuEl.value);
}
function onTriggerKeydown(e: KeyboardEvent) {
  if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
  // a card's own arrows move between cards
  if ((e.target as HTMLElement).closest('[data-tb-card]') === e.target) return;
  e.preventDefault();
  e.stopPropagation();
  if (!props.open) setOpen(true);
  else if (menuEl.value) focusMenuItem(menuEl.value, e.key === 'ArrowDown' ? 'first' : 'last');
}
function choose(item: KanbanMenuItem) {
  const keep = item.onSelect?.();
  if (item.checkbox) return;
  setOpen(false);
  if (keep !== false) focusTrigger();
}
const choiceOf = (item: KanbanMenuItem) => (item.checkbox ? 'multiple' : item.selected !== undefined ? 'single' : undefined);
</script>

<template>
  <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -- the span only catches the arrow keys bubbling up from the button inside it -->
  <span ref="wrapRef" role="presentation" :class="styles.menuWrap" @keydown="onTriggerKeydown"><slot name="trigger" /></span>
  <Teleport v-if="client && props.open" to="body">
    <!-- eslint-disable-next-line vuejs-accessibility/interactive-supports-focus -- APG menu: the keys land on the focused item and bubble here -->
    <Menu ref="card" :aria-label="props.label" tabindex="-1" :class="[floatingClass, styles.menu]" @keydown="onKeydown">
      <div v-if="props.heading" role="presentation" :class="styles.menuHeading" aria-hidden="true">{{ props.heading }}</div>
      <template v-for="item in props.items" :key="item.key">
        <MenuSeparator v-if="item.kind === 'separator'" />
        <DropdownMenuItem
          v-else
          :label="item.label"
          :row-size="44"
          :second-line="item.description"
          :selection="choiceOf(item)"
          :checked="choiceOf(item) === 'multiple' ? !!item.checked : !!item.selected"
          :show-checkbox="choiceOf(item) != null"
          :show-leading="item.leading != null"
          :show-sub-label="false"
          :show-title-badge="false"
          @click="choose(item)"
        >
          <template v-if="item.leading != null" #leading><KanbanRender :node="item.leading" /></template>
          <template v-if="item.trailing != null" #trailing><KanbanRender :node="item.trailing" /></template>
        </DropdownMenuItem>
      </template>
    </Menu>
  </Teleport>
</template>
