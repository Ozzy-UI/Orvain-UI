<script setup lang="ts">
import { computed, provide, ref } from 'vue';
import { clsx } from 'clsx';
import { accordionKeyTarget, toggleAccordionOpen } from '@orvain/utils';
import AccordionSection from './AccordionSection.vue';
import { AccordionContext, type AccordionContextValue, type AccordionMark, type AccordionMarkFace } from './context';
import styles from '@orvain/styles/components/Accordion/Accordion.module.css';

/** One item of an Accordion. */
export interface AccordionEntry {
  /** Identifies the item in `open` / `defaultOpen` / `change`. */
  id: string;
  /** The header text. */
  title: string;
  /** A second line under the title. */
  subtitle?: string | undefined;
  /** The answer: one string, or one string per paragraph. Leave it out when the `content` slot is the answer. */
  body?: string | readonly string[] | undefined;
  /** The item stays closed and says why in `note`; it keeps its tab stop. */
  disabled?: boolean | undefined;
  /** Shown under the title of a disabled item ("Available on Business"). */
  note?: string | undefined;
}

/** What the per-item scoped slots (React: render props) receive. */
export interface AccordionItemState {
  entry: AccordionEntry;
  index: number;
  open: boolean;
}

export interface AccordionProps {
  /** The items. Leave it out to place AccordionSection parts inside instead. */
  items?: readonly AccordionEntry[] | undefined;
  /** `multiple` lets any number of items stay open; `single` closes the others. Default `multiple`. */
  type?: 'single' | 'multiple' | undefined;
  /** The disclosure mark. Default `chevron`. */
  mark?: AccordionMark | undefined;
  /** What sits behind the mark: nothing, or a quiet round disc. Default `plain`. */
  markFace?: AccordionMarkFace | undefined;
  /** Where the mark sits. At the `start` it takes the lead's place. Default `end`. */
  markPosition?: 'start' | 'end' | undefined;
  /** The rail look: each lead sits in a round bullet, and opening an item fills it and draws a line down beside the answer. */
  rail?: boolean | undefined;
  /** `start` top-aligns lead, trailing and mark with the first line of a title that may wrap. Default `center`. */
  align?: 'center' | 'start' | undefined;
  /** The hairline between items. Default true. */
  dividers?: boolean | undefined;
  /** The heading that holds each header button. Default 3. */
  headingLevel?: 2 | 3 | 4 | 5 | 6 | undefined;
  /** The ids open at the start. */
  defaultOpen?: readonly string[] | undefined;
  /** Controlled: the ids that are open. Pair it with `change`. */
  open?: readonly string[] | undefined;
}

/**
 * Accordion: items that open and close in place. The header is the only button (a real
 * `h3 > button` with `aria-expanded`), the answer is a region below it. Arrow Up / Down,
 * Home and End move between headers (APG accordion). Disabled items stay closed, say why
 * and keep their tab stop. Pass `items` for plain rows, or place AccordionSection parts
 * inside for rows with a lead (number, icon, tick), a meta line, a trailing slot and any
 * content as the answer. The mark, the soft face, the rail and single / multiple / controlled
 * open are options here.
 */
const props = withDefaults(defineProps<AccordionProps>(), {
  items: undefined,
  type: 'multiple',
  mark: 'chevron',
  markFace: 'plain',
  markPosition: 'end',
  rail: false,
  align: 'center',
  dividers: true,
  headingLevel: 3,
  defaultOpen: () => [],
  open: undefined,
});
const emit = defineEmits<{
  /** Fires with the ids that are open after an item toggles. */
  change: [open: string[]];
}>();
const slots = defineSlots<{
  /** AccordionSection parts, when `items` is not enough (shown after the items). */
  default?(): unknown;
  /** Per item, in front of the title: a row number (IndexNumber), an icon, a read tick. */
  lead?(props: AccordionItemState): unknown;
  /** Per item, a quiet line under the title that holds its own parts: a topic Badge, a reading time. */
  meta?(props: AccordionItemState): unknown;
  /** Per item, after the text, before the mark: a Badge, a price, a time. */
  trailing?(props: AccordionItemState): unknown;
  /** Per item, a rich answer under the paragraphs: a table, code, a vote. */
  content?(props: AccordionItemState): unknown;
}>();

const list = ref<HTMLElement | null>(null);
const openState = ref<readonly string[]>(props.defaultOpen);
const current = computed(() => props.open ?? openState.value);

function toggle(value: string) {
  const next = toggleAccordionOpen(current.value, value, props.type === 'multiple');
  if (props.open === undefined) openState.value = next;
  emit('change', next);
}

provide(
  AccordionContext,
  computed<AccordionContextValue>(() => ({
    isOpen: (value) => current.value.includes(value),
    toggle,
    mark: props.mark,
    markFace: props.markFace,
    markPosition: props.markPosition,
    divider: props.dividers,
    align: props.align,
    rail: props.rail,
    headingLevel: props.headingLevel,
  })),
);

function onKeyDown(event: KeyboardEvent) {
  const button = (event.target as HTMLElement).closest<HTMLButtonElement>('button[data-accordion-header]');
  if (!button) return;
  const headers = Array.from(list.value?.querySelectorAll<HTMLButtonElement>('button[data-accordion-header]') ?? []);
  const target = accordionKeyTarget(event.key, headers.indexOf(button), headers.length);
  if (target === null) return;
  event.preventDefault();
  headers[target]?.focus();
}

const paragraphs = (body: string | readonly string[] | undefined) => (body == null ? [] : typeof body === 'string' ? [body] : body);
</script>

<template>
  <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -- roving Arrow/Home/End keys for the APG accordion; the focusable targets are the header buttons -->
  <div ref="list" :class="clsx(styles.root, props.mark === 'plus' && styles.plus)" role="group" @keydown="onKeyDown">
    <AccordionSection
      v-for="(entry, i) in props.items ?? []"
      :key="entry.id"
      :value="entry.id"
      :title="entry.title"
      :subtitle="entry.subtitle"
      :note="entry.note"
      :disabled="entry.disabled === true"
    >
      <template v-if="slots.lead" #lead><slot name="lead" :entry="entry" :index="i" :open="current.includes(entry.id)" /></template>
      <template v-if="slots.meta" #meta><slot name="meta" :entry="entry" :index="i" :open="current.includes(entry.id)" /></template>
      <template v-if="slots.trailing" #trailing><slot name="trailing" :entry="entry" :index="i" :open="current.includes(entry.id)" /></template>
      <p v-for="(text, k) in paragraphs(entry.body)" :key="k" :class="styles.para">{{ text }}</p>
      <slot name="content" :entry="entry" :index="i" :open="current.includes(entry.id)" />
    </AccordionSection>
    <slot />
  </div>
</template>
