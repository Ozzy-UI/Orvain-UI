<script setup lang="ts">
import { computed, nextTick, onUpdated, ref, useId } from 'vue';
import { clsx } from 'clsx';
import { focusMenuItem, handleMenuKeydown, setMenuRovingItem } from '@orvain/utils';
import { iconMoreHorizontal, type IconSource } from '@orvain/icons';
import DropdownMenuItem from '../../../DropdownMenuItem/DropdownMenuItem.vue';
import IconButton from '../../../IconButton/IconButton.vue';
import IconBase from '../../../Icon/IconBase.vue';
import Menu from '../../../Menu/Menu.vue';
import { floatingClass, useFloating } from '../../../../internal/useFloating';
import { useControllableState } from '../../../../internal/useControllableState';
import { useDismiss } from '../../../../internal/useDismiss';
import { usePresence } from '../../../../internal/usePresence';
import FeedTip from './FeedTip.vue';
import menu from '@orvain/styles/components/Dropdown/Dropdown.module.css';
import styles from '@orvain/styles/components/blocks/activityFeed/FeedParts/FeedPieces.module.css';

/** One row of a FeedMenu. */
export interface FeedMenuItem {
  key: string;
  label: string;
  icon?: IconSource | undefined;
  /** Text at the row's end (the time a snooze lands on). */
  meta?: string | undefined;
  disabled?: boolean | undefined;
  /** A choice row: `true` for the picked one, `false` for the others (a radio row with a trailing check). */
  checked?: boolean | undefined;
  /** A second line under the label (a choice row's hint). */
  sub?: string | undefined;
}

/**
 * FeedMenu: a round 28 Icon Button that opens the library menu (Dropdown's panel: floating through `useFloating`,
 * so no card edge cuts it, with DropdownMenuItem rows 44 high and the APG menu keys). Replaces the feed's local pop menus
 * (snooze, more, status, merge). `select` fires with the row's key; `openChange` lets a row keep its actions shown while it is open.
 * Internal to the activity feed and notification blocks.
 */
export interface FeedMenuProps {
  /** The trigger's name and tooltip ("Snooze"), and the menu's name. */
  label: string;
  items: readonly FeedMenuItem[];
  /** The trigger's glyph. Default the three dots. */
  icon?: IconSource | undefined;
  /** A keycap in the trigger's tooltip ("H"). */
  shortcut?: string | undefined;
  /** Which edge of the trigger the menu lines up with. Default `end`. */
  align?: 'start' | 'end' | undefined;
  /** Names the trigger for the feed's key handling (`data-act`). */
  act?: string | undefined;
  /** The trigger takes Tab (a menu outside a row's arrow-key set). Default off. */
  tabbable?: boolean | undefined;
  /** Controlled open state. */
  open?: boolean | undefined;
}
const props = withDefaults(defineProps<FeedMenuProps>(), { icon: () => iconMoreHorizontal, shortcut: undefined, align: 'end', act: undefined, tabbable: false, open: undefined });
defineSlots<{
  /** Your own button in place of the round Icon Button (a status Tag): bind `setRef`, `onClick`, `onKeyDown` and the aria props on it. No tooltip, and the trigger is a normal tab stop. */
  trigger?(props: { setRef: (el: unknown) => void; onClick: (e: MouseEvent) => void; onKeyDown: (e: KeyboardEvent) => void; 'aria-haspopup': 'menu'; 'aria-expanded': boolean; 'aria-controls': string | undefined }): unknown;
}>();
const emit = defineEmits<{
  /** A row was chosen; mirrors React `FeedMenuItem.onSelect`. */
  select: [key: string];
  /** The menu opened or closed; mirrors React `onOpenChange`. */
  openChange: [open: boolean];
  'update:open': [open: boolean];
}>();

const id = useId();
const [isOpen, setOpen] = useControllableState({
  value: () => props.open,
  defaultValue: false,
  onChange: (next) => {
    emit('update:open', next);
    emit('openChange', next);
  },
  name: 'FeedMenu open',
});
const rootRef = ref<HTMLSpanElement | null>(null);
const triggerRef = ref<{ $el?: unknown } | null>(null);
/** The shared Menu card: its element is the component's `$el`. */
const menuComp = ref<{ $el?: unknown } | null>(null);
const menuRef = computed(() => (menuComp.value?.$el instanceof HTMLElement ? menuComp.value.$el : null));
const { present } = usePresence(() => isOpen.value, menuComp);
useFloating({ open: () => present.value, anchor: () => rootRef.value, floating: () => menuRef.value, options: () => ({ side: 'bottom', align: props.align, offset: 8 }) });
let pendingFocus: 'first' | 'last' | null = null;
const focusTrigger = () => {
  const el = triggerRef.value?.$el;
  if (el instanceof HTMLElement) el.focus();
};
const close = () => setOpen(false);
function syncMenuFocus() {
  if (!isOpen.value || !menuRef.value) return;
  setMenuRovingItem(menuRef.value);
  if (pendingFocus) {
    focusMenuItem(menuRef.value, pendingFocus);
    pendingFocus = null;
  }
}
function openWith(focus: 'first' | 'last') {
  if (isOpen.value && menuRef.value) {
    focusMenuItem(menuRef.value, focus);
    return;
  }
  pendingFocus = focus;
  setOpen(true);
  void nextTick(syncMenuFocus);
}
onUpdated(syncMenuFocus);
useDismiss({
  open: isOpen,
  ignore: [rootRef],
  onDismiss: (reason) => {
    const hadFocus = rootRef.value?.contains(document.activeElement) ?? false;
    close();
    if (reason === 'escape' && hadFocus) focusTrigger();
  },
});
function onTriggerKeyDown(e: KeyboardEvent) {
  if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    openWith('first');
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    openWith('last');
  }
}
function onTriggerClick(e: MouseEvent) {
  e.stopPropagation();
  if (isOpen.value) close();
  else openWith('first');
}
function onMenuKeyDown(e: KeyboardEvent) {
  if (!menuRef.value) return;
  if (handleMenuKeydown(e, menuRef.value)) return;
  if (e.key === 'Tab') close();
}
function onMenuClick(e: MouseEvent) {
  e.stopPropagation();
  if ((e.target as HTMLElement).closest('button')) {
    close();
    focusTrigger();
  }
}
const setTriggerRef = (el: unknown) => {
  triggerRef.value = el as { $el?: unknown } | null;
};
const menuClass = computed(() => clsx(floatingClass, menu.menu, menu.menuQuiet));
</script>

<template>
  <span ref="rootRef" :class="styles.menuAnchor" :data-open="isOpen || undefined">
    <slot v-if="$slots.trigger" name="trigger" v-bind="{ setRef: setTriggerRef, onClick: onTriggerClick, onKeyDown: onTriggerKeyDown, 'aria-haspopup': 'menu' as const, 'aria-expanded': isOpen, 'aria-controls': isOpen ? `${id}-menu` : undefined }" />
    <FeedTip v-else :label="props.label" :shortcut="props.shortcut">
      <IconButton
        ref="triggerRef"
        :size="28"
        shape="round"
        :icon="props.icon"
        :tabindex="props.tabbable ? 0 : -1"
        :data-act="props.act"
        aria-haspopup="menu"
        :aria-expanded="isOpen"
        :aria-controls="isOpen ? `${id}-menu` : undefined"
        :aria-label="props.label"
        @click="onTriggerClick"
        @keydown="onTriggerKeyDown"
      />
    </FeedTip>
    <Menu v-if="present" :id="`${id}-menu`" ref="menuComp" tabindex="-1" :aria-label="props.label" :class="menuClass" @keydown="onMenuKeyDown" @click="onMenuClick">
      <DropdownMenuItem
        v-for="it in props.items"
        :key="it.key"
        :row-size="44"
        :show-checkbox="it.checked === undefined ? false : undefined"
        :selection="it.checked === undefined ? undefined : 'single'"
        :checked="it.checked"
        :show-sub-label="it.sub ? undefined : false"
        :second-line="it.sub"
        :label="it.label"
        :disabled="it.disabled"
        :show-leading="!!it.icon"
        @click="emit('select', it.key)"
      >
        <template v-if="it.icon" #leading><IconBase :icon="it.icon" :size="18" :stroke-width="1.6" /></template>
        <template v-if="it.meta != null" #trailing>{{ it.meta }}</template>
      </DropdownMenuItem>
    </Menu>
  </span>
</template>
