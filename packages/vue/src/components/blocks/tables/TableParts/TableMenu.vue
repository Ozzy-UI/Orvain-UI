<script setup lang="ts">
import { useIsClient } from '../../../../internal/useIsClient';
import { computed, nextTick, onBeforeUnmount, watch, ref } from 'vue';
import IconBase from '../../../Icon/IconBase.vue';
import Menu from '../../../Menu/Menu.vue';
import DropdownMenuItem from '../../../DropdownMenuItem/DropdownMenuItem.vue';
import type { TableMenuItem } from './types';
import parts from '@orvain/styles/components/blocks/tables/TableParts/TableParts.module.css';
import MenuSeparator from '../../../Menu/MenuSeparator.vue';
import { floatingClass, useFloating } from '../../../../internal/useFloating';

/**
 * A menu button's popup (APG menu): opens under its button, Arrow keys move,
 * Home/End jump, Enter/Space pick, Escape or Tab close and give focus back.
 * It is placed by `useFloating` and flips above the button when there is no room below.
 * Internal to the table blocks.
 */
const isClient = useIsClient();
export interface TableMenuProps {
  anchor: HTMLElement | null;
  items: TableMenuItem[];
  label: string;
  align?: 'start' | 'end';
}

const props = withDefaults(defineProps<TableMenuProps>(), { align: 'end' });
const emit = defineEmits<{ pick: [key: string]; close: [] }>();

const card = ref<InstanceType<typeof Menu> | null>(null);
/** The Menu card's element. */
const el = computed<HTMLElement | null>(() => card.value?.el ?? null);
const actionable = computed(() => props.items.filter((i) => !i.separator));
const cur = ref(Math.max(0, actionable.value.findIndex((i) => i.checked)));
const radio = computed(() => props.items.some((i) => i.checked !== undefined));

const focusCur = () => el.value?.querySelectorAll<HTMLElement>('[role^="menuitem"]')[cur.value]?.focus();
const down = (e: PointerEvent) => {
  const t = e.target as Node;
  if (!el.value?.contains(t) && !props.anchor?.contains(t)) emit('close');
};
useFloating({
  open: () => !!props.anchor && isClient.value,
  anchor: () => props.anchor,
  floating: () => el.value,
  options: () => ({ side: 'bottom', align: props.align, offset: 6, flip: true, shift: true }),
});
watch(
  el,
  async (node) => {
    if (!node) return;
    await nextTick();
    focusCur();
    document.addEventListener('pointerdown', down, true);
  },
  { flush: 'post' },
);
onBeforeUnmount(() => document.removeEventListener('pointerdown', down, true));

const move = (n: number) => {
  cur.value = n;
  void nextTick(focusCur);
};
const key = (e: KeyboardEvent) => {
  const n = actionable.value.length;
  if (e.key === 'ArrowDown') move((cur.value + 1) % n);
  else if (e.key === 'ArrowUp') move((cur.value - 1 + n) % n);
  else if (e.key === 'Home') move(0);
  else if (e.key === 'End') move(n - 1);
  else if (e.key === 'Escape' || e.key === 'Tab') {
    if (e.key === 'Escape') e.stopPropagation();
    e.preventDefault();
    emit('close');
    props.anchor?.focus();
    return;
  } else return;
  e.preventDefault();
};
const pick = (k: string) => {
  emit('pick', k);
  emit('close');
  props.anchor?.focus();
};

const indexOf = (it: TableMenuItem) => actionable.value.indexOf(it);
</script>

<template>
  <Teleport v-if="isClient" to="body">
    <!-- eslint-disable-next-line vuejs-accessibility/interactive-supports-focus -- APG menu: the keys land on the focused item and bubble here -->
    <Menu ref="card" :aria-label="props.label" :class="[floatingClass, parts.menu]" @keydown="key">
      <template v-for="it in props.items" :key="it.key">
        <MenuSeparator v-if="it.separator" />
        <DropdownMenuItem
          v-else
          :label="it.label"
          :selection="radio ? 'single' : undefined"
          :checked="radio ? !!it.checked : undefined"
          :show-checkbox="false"
          :show-leading="!!it.icon"
          :application="it.danger ? 'error' : undefined"
          :tabindex="indexOf(it) === cur ? 0 : -1"
          @click="pick(it.key)"
        >
          <template v-if="it.icon" #leading><IconBase :icon="it.icon" :size="16" /></template>
        </DropdownMenuItem>
      </template>
    </Menu>
  </Teleport>
</template>
