<script setup lang="ts">
import type { AccordionItemsMark, AccordionItemsVariant } from '@orvain/utils';
import AccordionItemsView from '../AccordionItemsParts/AccordionItemsView.vue';
import type { AccordionItemsItem } from '../AccordionItemsParts/types';

export interface AccordionItemsBlockProps {
  /** The items: title, answer paragraphs and, per variant, an info mark, a soft tag, a copyable value or a command. */
  items: AccordionItemsItem[];
  /** The anatomy of an item: boxed rows, a number column, header card over body card, a soft tag with a key field, or no box at all. */
  variant?: AccordionItemsVariant;
  /** `multiple` lets any number of items stay open; `single` closes the others. */
  type?: 'single' | 'multiple';
  /** Bordered: the disclosure mark. A chevron turns over; a plus folds its upright away into a minus. */
  mark?: AccordionItemsMark;
  /** The ids open at the start. */
  defaultOpen?: string[];
  /** Controlled: the ids that are open. Pair it with `change`. */
  open?: string[];
  /** Numbered and Minimal sit on a page-like sheet. Turn it off to place them on your own surface. */
  sheet?: boolean;
}

/**
 * Accordion items, refined: one item in five dresses (bordered, numbered, split cards, badge, minimal) built from the same parts. Cards have no outline, a resting lift and a hover that tints the face; the header is the only button and the answer is a region below it.
 */
const props = withDefaults(defineProps<AccordionItemsBlockProps>(), { variant: 'bordered', type: 'multiple', mark: 'chevron', defaultOpen: () => [], open: undefined, sheet: true });
const emit = defineEmits<{
  /** Fires with the ids that are open after an item toggles. */
  change: [open: string[]];
  /** Fires with the value after Badge's copy button copied it. */
  copy: [value: string];
}>();
defineSlots<{
  /** Content at the end of an item's header, before the mark (a price). Keep it non-interactive: it sits inside the header button. */
  trailing?(props: { item: AccordionItemsItem; index: number; open: boolean }): unknown;
  /** Free-form body under an item's answer paragraphs (a photo, a rating, a button). */
  content?(props: { item: AccordionItemsItem; index: number; open: boolean }): unknown;
}>();
</script>

<template>
  <AccordionItemsView v-bind="props" dress="refined" @change="(o) => emit('change', o)" @copy="(v) => emit('copy', v)">
    <template v-if="$slots.trailing" #trailing="p"><slot name="trailing" v-bind="p" /></template>
    <template v-if="$slots.content" #content="p"><slot name="content" v-bind="p" /></template>
  </AccordionItemsView>
</template>
