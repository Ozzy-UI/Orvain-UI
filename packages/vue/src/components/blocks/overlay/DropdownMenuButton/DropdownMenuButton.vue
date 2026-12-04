<script setup lang="ts">
import { computed, nextTick, onUpdated, ref } from 'vue';
import { focusMenuItem, handleMenuKeydown, MENU_ITEM_SELECTOR, setMenuRovingItem } from '@orvain/utils';
import { iconCheckStraight } from '@orvain/icons';
import DropdownMenuItem from '../../../DropdownMenuItem/DropdownMenuItem.vue';
import IconBase from '../../../Icon/IconBase.vue';
import Popover from '../Popover/Popover.vue';
import type { PopoverPlacement, PopoverProps } from '../Popover/Popover.vue';
import { useControllableState } from '../../../../internal/useControllableState';
import styles from '@orvain/styles/components/blocks/overlay/DropdownMenuButton/DropdownMenuButton.module.css';

export interface DropdownMenuOption {
  key: string;
  /** Item label text (also used as the heading text for `kind: 'heading'`).
   *  Override with the `label` scoped slot for rich content. */
  label?: string;
  /** Second line under the label (the Dropdown Items "Description" style). */
  description?: string;
  /** Makes the item one choice of a set: it becomes a `menuitemradio` with
   *  `aria-checked`, and the chosen one (true) shows a check mark where
   *  `trailing` would go. Leave unset for a plain `menuitem`. */
  checked?: boolean;
  /** Trailing text — kbd shortcut, badge, etc. (React `trailing`). Wins over
   *  the check mark. The `trailing` slot overrides it. */
  trailing?: string;
  onSelect?: () => void;
  href?: string;
  disabled?: boolean;
  /** 'item' (default) | 'separator' | 'heading'. */
  kind?: 'item' | 'separator' | 'heading';
  /** Visual intent — use 'danger' for destructive actions. */
  intent?: 'default' | 'danger';
}

export interface DropdownMenuButtonProps {
  items: DropdownMenuOption[];
  /** Controlled open. If omitted, the component manages its own state (use with v-model:open). */
  open?: boolean;
  /** Initial open state for uncontrolled use. Ignored when `open` is provided. */
  defaultOpen?: boolean;
  placement?: PopoverPlacement;
  /** Overrides forwarded to the inner `<Popover>`.
   *  @example <DropdownMenuButton :popover-props="{ placement: 'top', open: true }" /> */
  popoverProps?: Partial<PopoverProps>;
}

const props = withDefaults(defineProps<DropdownMenuButtonProps>(), {
  // Explicit `undefined` stops Vue's boolean casting (absent → false), so the
  // menu is only controlled when the parent binds `open` (or v-model:open).
  open: undefined,
  defaultOpen: false,
  placement: 'bottom',
});

const emit = defineEmits<{
  (e: 'update:open', value: boolean): void;
  (e: 'openChange', value: boolean): void;
}>();

defineSlots<{
  /** The trigger element (e.g. a `<Button>`). The menu opens on click. */
  trigger?(): unknown;
  /** Leading icon override for an item — receives the item. */
  icon?(props: { item: DropdownMenuOption }): unknown;
  /** Label override for an item — receives the item. Falls back to `item.label`. */
  label?(props: { item: DropdownMenuOption }): unknown;
  /** Trailing slot override for an item — kbd shortcut, badge, etc. */
  trailing?(props: { item: DropdownMenuOption }): unknown;
}>();

const [isOpen, setOpen] = useControllableState({
  value: () => props.open,
  defaultValue: props.defaultOpen,
  onChange: (value) => {
    emit('update:open', value);
    emit('openChange', value);
  },
  name: 'DropdownMenuButton open',
});

// WAI-ARIA APG menu button: ArrowDown / ArrowUp on the trigger open on the
// first / last item (click, Enter and Space open on the first through the
// Popover's initial focus); arrows, Home / End and typeahead move inside the
// menu; choosing an item closes it and returns focus to the trigger.
const triggerWrapRef = ref<HTMLSpanElement | null>(null);
const menuRef = ref<HTMLUListElement | null>(null);
let pendingFocus: 'first' | 'last' | null = null;

function focusTrigger() {
  triggerWrapRef.value
    ?.querySelector<HTMLElement>('button, [href], input, [tabindex]:not([tabindex="-1"])')
    ?.focus();
}

function syncMenuFocus() {
  if (!isOpen.value || !menuRef.value) return;
  setMenuRovingItem(menuRef.value);
  if (pendingFocus) {
    focusMenuItem(menuRef.value, pendingFocus);
    pendingFocus = null;
  }
}
onUpdated(syncMenuFocus);

function onTriggerKeyDown(e: KeyboardEvent) {
  if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
  e.preventDefault();
  const focus = e.key === 'ArrowDown' ? 'first' : 'last';
  if (isOpen.value && menuRef.value) {
    focusMenuItem(menuRef.value, focus);
    return;
  }
  pendingFocus = focus;
  setOpen(true);
  void nextTick(syncMenuFocus);
}

// Tab leaves the menu like any other control (focus moving out closes it);
// Shift+Tab closes it back onto the trigger, the tab stop before it.
function onMenuKeyDown(e: KeyboardEvent) {
  if (e.key === 'Tab' && e.shiftKey) {
    e.preventDefault();
    setOpen(false);
    focusTrigger();
    return;
  }
  if (menuRef.value) handleMenuKeydown(e, menuRef.value);
}

function onItemSelect(item: DropdownMenuOption) {
  if (item.disabled) return;
  item.onSelect?.();
  setOpen(false);
  focusTrigger();
}

function onItemLinkClick(item: DropdownMenuOption, event: MouseEvent) {
  if (item.disabled) {
    event.preventDefault();
    return;
  }
  onItemSelect(item);
}

/** Description style and the `menuitemradio` role for the items that use them. */
function itemExtras(item: DropdownMenuOption): Record<string, unknown> {
  return {
    ...(item.description != null ? { variant: 'description', showTitleBadge: false } : {}),
    ...(item.checked !== undefined ? { role: 'menuitemradio', 'aria-checked': String(item.checked) } : {}),
  };
}

// Mirrors the React source's `<Popover open={open} ... arrow={false} {...popoverProps}>`
// spread order — `popoverProps` is applied last, so it can override `open` too
// (see the `popoverProps` doc example).
const popoverBindings = computed<PopoverProps>(() => ({
  open: isOpen.value,
  placement: props.placement,
  arrow: false,
  haspopup: 'menu',
  initialFocus: MENU_ITEM_SELECTOR,
  ...(props.popoverProps ?? {}),
}));

</script>

<template>
  <Popover v-bind="popoverBindings" :class="styles.panel" @open-change="setOpen(false)">
    <template #trigger>
      <!-- Catches the trigger's own click and arrow keys as they bubble up: the
           wrapper has no role of its own (the trigger inside is the button). -->
      <span ref="triggerWrapRef" role="presentation" :class="styles.triggerWrap" @click="setOpen(!isOpen)" @keydown="onTriggerKeyDown">
        <slot name="trigger" />
      </span>
    </template>
    <ul ref="menuRef" role="menu" tabindex="-1" :class="styles.list" @keydown="onMenuKeyDown">
      <template v-for="item in items" :key="item.key">
        <li v-if="item.kind === 'separator'" :class="styles.separator" role="separator" />
        <li v-else-if="item.kind === 'heading'" :class="styles.heading">
          <slot name="label" :item="item">{{ item.label }}</slot>
        </li>
        <li v-else role="none">
          <DropdownMenuItem
            :label="item.label"
            :href="item.href || undefined"
            :disabled="item.disabled ?? false"
            :application="item.intent === 'danger' ? 'error' : undefined"
            v-bind="itemExtras(item)"
            :show-leading="!!$slots.icon"
            :show-sub-label="false"
            :show-checkbox="false"
            :show-arrow="!!($slots.trailing || item.trailing || item.checked)"
            @click="(e: MouseEvent) => (item.href ? onItemLinkClick(item, e) : onItemSelect(item))"
          >
            <template #leading><slot name="icon" :item="item" /></template>
            <template #label><slot name="label" :item="item">{{ item.label }}</slot></template>
            <template v-if="item.description != null" #description>{{ item.description }}</template>
            <template #swapArrow
              ><slot name="trailing" :item="item"
                ><template v-if="item.trailing">{{ item.trailing }}</template
                ><IconBase v-else-if="item.checked" :icon="iconCheckStraight" :size="16" :stroke-width="2" /></slot
            ></template>
          </DropdownMenuItem>
        </li>
      </template>
    </ul>
  </Popover>
</template>
