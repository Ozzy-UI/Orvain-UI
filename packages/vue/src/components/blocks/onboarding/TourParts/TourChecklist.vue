<script lang="ts">
import type { IconSource } from '@orvain/icons';
import type { TourTone } from './TourIcon.vue';

/** One row of the checklist menu: a step that asks you to do something, or the replay row. */
export interface TourChecklistItem {
  key: string;
  label: string | undefined;
  secondLine?: string | undefined;
  /** Ticked: done by hand. */
  done?: boolean;
  /** The row's icon, drawn as a TourIcon. */
  icon: IconSource;
  tone?: TourTone | undefined;
  onSelect: () => void;
}
</script>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue';
import { focusMenuItem, handleMenuKeydown, setMenuRovingItem } from '@orvain/utils';
import DropdownMenuItem from '../../../DropdownMenuItem/DropdownMenuItem.vue';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import Menu from '../../../Menu/Menu.vue';
import { floatingClass, useFloating } from '../../../../internal/useFloating';
import { useDismiss } from '../../../../internal/useDismiss';
import TourIcon from './TourIcon.vue';
import { tourParts } from './styles';

/**
 * The checklist dock of the hands-on tours: a pill with a progress ring that counts what you did, and the shared
 * Menu (DropdownMenuItem rows) above it, placed by useFloating, to jump to any step or replay. Opening it pauses
 * the tour; arrows, Home and End move through the rows; Escape or a press outside closes it. The pill is pinned
 * by the kit (`.dock`).
 */
const props = withDefaults(
  defineProps<{
    /** The pill's label, the menu's title and its accessible name. */
    title: string;
    /** The count on the pill, after the label ("2/3"). */
    pillCount: string;
    /** The count in the menu's head ("2 of 3 done"). */
    headCount: string;
    /** The pill's accessible description (what the ring counts). */
    description: string;
    /** How much of the ring is filled, 0 to 100. */
    progress: number;
    items: readonly TourChecklistItem[];
    /** The last row: replay or start the tour. */
    replay: Omit<TourChecklistItem, 'key' | 'done' | 'tone'>;
    /** `data-tour-keep` on the pill and the menu (the family's engine keeps them out of the dim). */
    keep?: boolean;
    /** Marks the pill as where focus returns when the tour ends (`data-return`). */
    returnHere?: boolean;
  }>(),
  { keep: false, returnHere: false },
);
/** The menu opened (a running tour pauses). */
const emit = defineEmits<{ (e: 'open'): void }>();

const open = ref(false);
const pillC = ref<{ $el: HTMLElement } | null>(null);
const pill = computed(() => pillC.value?.$el ?? null);
const menuC = ref<{ el: HTMLElement | null } | null>(null);
const menu = computed(() => menuC.value?.el ?? null);
defineExpose({ el: () => pill.value });
const keepAttr = computed(() => (props.keep ? { 'data-tour-keep': '' } : {}));

useFloating({
  open: () => open.value,
  anchor: () => pill.value,
  floating: () => menu.value,
  options: () => ({ side: 'top', align: 'end', flip: true, shift: 'both' }),
  measure: (el) => {
    const gap = parseFloat(getComputedStyle(el).getPropertyValue('--tp-gap')) || 0;
    return { offset: gap, padding: gap };
  },
});
watch(open, async (v) => {
  if (!v) return;
  await nextTick();
  if (!menu.value) return;
  setMenuRovingItem(menu.value);
  focusMenuItem(menu.value, 'first');
});
useDismiss({
  open,
  ignore: () => [menu.value, pill.value],
  onDismiss: (reason) => {
    const had = menu.value?.contains(document.activeElement) ?? false;
    open.value = false;
    if (reason === 'escape' && had) pill.value?.focus();
  },
});

function show() {
  emit('open');
  open.value = true;
}
function toggle() {
  if (open.value) {
    open.value = false;
    pill.value?.focus();
  } else show();
}
function pillKey(e: KeyboardEvent) {
  if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && !open.value) {
    e.preventDefault();
    show();
  }
}
function menuKey(e: KeyboardEvent) {
  if (!menu.value) return;
  if (handleMenuKeydown(e, menu.value)) return;
  if (e.key === 'Tab') open.value = false;
}
function pick(row: { onSelect: () => void }) {
  open.value = false;
  row.onSelect();
}
</script>

<template>
  <FlatButton
    ref="pillC"
    variant="secondary"
    intent="neutral"
    size="sm"
    pill
    :right-icon="false"
    :progress="progress"
    :class="tourParts.dock"
    v-bind="{ ...keepAttr, ...(returnHere ? { 'data-return': '' } : {}) }"
    aria-haspopup="menu"
    :aria-expanded="open"
    :aria-description="description"
    @click="toggle"
    @keydown="pillKey"
  >
    <span :class="tourParts.lb">{{ title }}</span>
    <span :class="tourParts.dockCn">{{ pillCount }}</span>
  </FlatButton>
  <Menu v-if="open" ref="menuC" :aria-label="title" :tabindex="-1" :class="[floatingClass, tourParts.clist]" v-bind="keepAttr" @keydown="menuKey">
    <div :class="tourParts.ch">
      <b>{{ title }}</b>
      <span :class="tourParts.cnt">{{ headCount }}</span>
    </div>
    <DropdownMenuItem
      v-for="row in items"
      :key="row.key"
      :show-checkbox="false"
      :row-size="44"
      :label="row.label"
      :second-line="row.secondLine"
      :done="row.done ?? false"
      @click="pick(row)"
    >
      <template #leading><TourIcon :icon="row.icon" :tone="row.tone" /></template>
    </DropdownMenuItem>
    <DropdownMenuItem :show-checkbox="false" :row-size="44" :label="replay.label" :second-line="replay.secondLine" @click="pick(replay)">
      <template #leading><TourIcon :icon="replay.icon" /></template>
    </DropdownMenuItem>
  </Menu>
</template>
