<script lang="ts">
export interface SegItem {
  k: string;
  /** Plain text when the item has no slot. */
  text?: string;
  /** Accessible name when the item shows no text. */
  aria?: string;
  tip?: string;
}
</script>

<script setup lang="ts">
import SegmentedControl from '../../../SegmentedControl/SegmentedControl.vue';
import { useColorRoot } from './colorRoot';

/**
 * A segmented capsule (APG radio group) with a thumb that slides: the library's
 * SegmentedControl (36px), with the kit's tip layer
 * shown on hover and keyboard focus for the items that carry one. Item content goes in the `item-<k>` slots.
 */
const props = defineProps<{ label: string; items: SegItem[]; value: string }>();
defineSlots<Record<string, () => unknown>>();
const emit = defineEmits<{ change: [k: string] }>();
const { showTip, hideTip } = useColorRoot();
const tipOf = (target: EventTarget | null) => {
  const btn = (target as HTMLElement | null)?.closest<HTMLElement>('[data-value]') ?? null;
  const text = btn ? props.items.find((it) => it.k === btn.dataset.value)?.tip : undefined;
  return btn && text ? { btn, text } : null;
};
const onOver = (e: PointerEvent) => {
  const hit = tipOf(e.target);
  if (hit) showTip(hit.btn, 450, hit.text);
};
const onFocus = (e: FocusEvent) => {
  const hit = tipOf(e.target);
  if (hit && (e.target as HTMLElement).matches(':focus-visible')) showTip(hit.btn, 250, hit.text);
};
</script>

<template>
  <SegmentedControl
    pill
    size="36"
    :full-width="false"
    :aria-label="label"
    :items="items.map((it) => ({ value: it.k, ...(it.text ? { label: it.text } : {}), ...(it.aria ? { 'aria-label': it.aria } : {}) }))"
    :model-value="value"
    @value-change="(k: string) => emit('change', k)"
    @pointerover="onOver"
    @pointerout="hideTip()"
    @focusin="onFocus"
    @focusout="hideTip()"
  >
    <template #item="{ item }">
      <slot :name="`item-${item.value}`">{{ item.label }}</slot>
    </template>
  </SegmentedControl>
</template>
