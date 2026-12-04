<script lang="ts">
/** One row of the checklist menu: a step that asks you to do something, or the replay row. */
export interface TourChecklistItem {
  key: string;
  label: string | undefined;
  secondLine?: string | undefined;
  /** Ticked: done by hand. */
  done?: boolean;
  onSelect: () => void;
}
</script>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue';
import DropdownMenuItem from '../../../DropdownMenuItem/DropdownMenuItem.vue';
import Divider from '../../../Divider/Divider.vue';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import { tourParts } from './styles';

/**
 * The checklist dock of the hands-on tours: a pill with a progress ring that counts what you did, and a menu to
 * jump to any step or replay. Opening it pauses the tour; arrows, Home and End move through the rows; Escape
 * closes it and returns to the pill. Shared by the three tour families. The squares before the labels come in
 * through the `leading` slot (per step) and the `replayLeading` slot.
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
    /** The last row, under the divider: replay or start the tour. */
    replay: Omit<TourChecklistItem, 'key' | 'done'>;
    /** The family's placement of the pill. */
    className?: string | undefined;
    /** The family's placement and surface of the menu. */
    menuClassName?: string | undefined;
    /** `data-tour-keep` on the pill and the menu (the family's engine keeps them out of the dim). */
    keep?: boolean;
    /** Marks the pill as where focus returns when the tour ends (`data-return`). */
    returnHere?: boolean;
  }>(),
  { className: undefined, menuClassName: undefined, keep: false, returnHere: false },
);
const emit = defineEmits<{ (e: 'open'): void }>();
defineSlots<{ leading?(p: { item: TourChecklistItem }): unknown; replayLeading?(): unknown }>();

const open = ref(false);
const pillC = ref<{ $el: HTMLElement } | null>(null);
const pill = computed(() => pillC.value?.$el ?? null);
const menu = ref<HTMLElement | null>(null);
defineExpose({ el: () => pill.value });
const keepAttr = computed(() => (props.keep ? { 'data-tour-keep': '' } : {}));

function close(focus: boolean) {
  open.value = false;
  if (focus) pill.value?.focus();
}
function show() {
  emit('open');
  open.value = true;
}
watch(open, (v) => {
  if (v) {
    nextTick(() => menu.value?.querySelector<HTMLElement>('[role="menuitem"]')?.focus());
    document.addEventListener('pointerdown', away);
  } else document.removeEventListener('pointerdown', away);
});
function away(e: PointerEvent) {
  const el = e.target as Node;
  if (!menu.value?.contains(el) && !pill.value?.contains(el)) open.value = false;
}
onBeforeUnmount(() => document.removeEventListener('pointerdown', away));
function rowKey(e: KeyboardEvent) {
  const rows = Array.from(menu.value?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []);
  const j = rows.indexOf(e.currentTarget as HTMLElement);
  let to: HTMLElement | undefined;
  if (e.key === 'ArrowDown') to = rows[(j + 1) % rows.length];
  else if (e.key === 'ArrowUp') to = rows[(j - 1 + rows.length) % rows.length];
  else if (e.key === 'Home') to = rows[0];
  else if (e.key === 'End') to = rows[rows.length - 1];
  else if (e.key === 'Escape') {
    e.preventDefault();
    close(true);
  } else if (e.key === 'Tab') close(false);
  if (to) {
    e.preventDefault();
    to.focus();
  }
}
function pillKey(e: KeyboardEvent) {
  if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && !open.value) {
    e.preventDefault();
    show();
  }
}
function pick(row: { onSelect: () => void }) {
  close(false);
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
    :progress-duration="600"
    :class="className"
    v-bind="{ ...keepAttr, ...(returnHere ? { 'data-return': '' } : {}) }"
    aria-haspopup="menu"
    :aria-expanded="open"
    :aria-description="description"
    @click="open ? close(true) : show()"
    @keydown="pillKey"
  >
    <span :class="tourParts.lb">{{ title }}</span>
    <span :class="tourParts.dockCn">{{ pillCount }}</span>
  </FlatButton>
  <div v-if="open" ref="menu" :class="[tourParts.clist, menuClassName]" v-bind="keepAttr" role="menu" :aria-label="title">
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
      @keydown="rowKey"
      @click="pick(row)"
    >
      <template #leading><slot name="leading" :item="row" /></template>
    </DropdownMenuItem>
    <Divider :class="tourParts.msep" />
    <DropdownMenuItem :show-checkbox="false" :row-size="44" :label="replay.label" :second-line="replay.secondLine" @keydown="rowKey" @click="pick(replay)">
      <template #leading><slot name="replayLeading" /></template>
    </DropdownMenuItem>
  </div>
</template>
