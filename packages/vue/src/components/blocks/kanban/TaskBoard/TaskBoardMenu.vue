<script setup lang="ts">
import { onUpdated, ref, type VNodeChild } from 'vue';
import { focusMenuItem, handleMenuKeydown, MENU_ITEM_SELECTOR, setMenuRovingItem } from '@orvain/utils';
import { iconCheckStraight } from '@orvain/icons';
import DropdownMenuItem from '../../../DropdownMenuItem/DropdownMenuItem.vue';
import IconBase from '../../../Icon/IconBase.vue';
import Popover from '../../overlay/Popover/Popover.vue';
import { Render } from './TaskBoardParts';
import styles from '@orvain/styles/components/blocks/kanban/TaskBoard/TaskBoard.module.css';

export interface TaskBoardMenuItem {
  key: string;
  kind?: 'item' | 'separator';
  label?: string;
  /** Second line (two-line item). */
  description?: string;
  leading?: VNodeChild | (() => VNodeChild);
  trailing?: VNodeChild | (() => VNodeChild);
  /** A checkbox item (filters, assignees): toggles and keeps the menu open. */
  checkbox?: boolean;
  checked?: boolean;
  /** One choice of a set: a check mark at the end. */
  selected?: boolean;
  /** Return false to keep focus where the action put it (instead of the trigger). */
  onSelect?: () => void | false;
}

/** The board's menus: Popover + DropdownMenuItem rows, APG menu keys. */
const props = withDefaults(
  defineProps<{
    open: boolean;
    label: string;
    heading?: string;
    items: TaskBoardMenuItem[];
    align?: 'start' | 'end';
  }>(),
  { heading: undefined, align: 'start' },
);
const emit = defineEmits<{ 'update:open': [open: boolean]; openChange: [open: boolean] }>();
defineSlots<{
  /** The button that opens the menu. */
  trigger(): unknown;
}>();
const setOpen = (o: boolean) => {
  emit('update:open', o);
  emit('openChange', o);
};

const wrapRef = ref<HTMLSpanElement | null>(null);
const menuRef = ref<HTMLUListElement | null>(null);
const focusTrigger = () => wrapRef.value?.querySelector<HTMLElement>('button')?.focus();

onUpdated(() => {
  if (props.open && menuRef.value) setMenuRovingItem(menuRef.value);
});

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Tab') {
    setOpen(false);
    return;
  }
  if (menuRef.value) handleMenuKeydown(e, menuRef.value);
}
function onTriggerKeydown(e: KeyboardEvent) {
  if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
  e.preventDefault();
  e.stopPropagation();
  if (!props.open) setOpen(true);
  else if (menuRef.value) focusMenuItem(menuRef.value, e.key === 'ArrowDown' ? 'first' : 'last');
}
function choose(item: TaskBoardMenuItem) {
  const keep = item.onSelect?.();
  if (item.checkbox) return;
  setOpen(false);
  if (keep !== false) focusTrigger();
}
</script>

<template>
  <Popover
    :open="open"
    placement="bottom"
    :align="align"
    :offset="6"
    :arrow="false"
    haspopup="menu"
    :initial-focus="MENU_ITEM_SELECTOR"
    @open-change="(o: boolean) => setOpen(o)"
  >
    <template #trigger>
      <span ref="wrapRef" role="presentation" style="display: contents" @keydown="onTriggerKeydown"><slot name="trigger" /></span>
    </template>
    <ul ref="menuRef" role="menu" :aria-label="label" tabindex="-1" :class="styles.menu" @keydown="onKeydown">
      <li v-if="heading" role="presentation" :class="styles.menuHeading" aria-hidden="true">{{ heading }}</li>
      <template v-for="item in items" :key="item.key">
        <li v-if="item.kind === 'separator'" role="separator" :class="styles.menuSeparator" />
        <li v-else role="none">
          <DropdownMenuItem
            :label="item.label"
            :variant="item.description ? 'description' : 'basic'"
            :description="item.description"
            spacing="sm"
            :show-leading="item.leading != null"
            :show-sub-label="false"
            :show-title-badge="false"
            :show-checkbox="!!item.checkbox"
            :checked="!!item.checked"
            v-bind="!item.checkbox && item.selected !== undefined ? { role: 'menuitemradio', 'aria-checked': item.selected } : {}"
            :show-arrow="item.trailing != null || !!item.selected"
            @click="choose(item)"
          >
            <template #leading><Render :node="item.leading" /></template>
            <template #swapArrow
              ><Render v-if="item.trailing != null" :node="item.trailing" /><IconBase
                v-else-if="item.selected"
                :icon="iconCheckStraight"
                :size="14"
                :stroke-width="2"
            /></template>
          </DropdownMenuItem>
        </li>
      </template>
    </ul>
  </Popover>
</template>
