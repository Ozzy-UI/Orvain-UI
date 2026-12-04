<script setup lang="ts">
import { computed, h, inject, ref, useId } from 'vue';
import { clsx } from 'clsx';
import { iconChevronDown, iconPlusMinus, type IconSource } from '@orvain/icons';
import Fold from '../Fold/Fold.vue';
import IconBase from '../Icon/IconBase.vue';
import { AccordionContext, type AccordionHeaderProps, type AccordionMark, type AccordionMarkFace, type AccordionPanelProps } from './context';
import styles from '@orvain/styles/components/Accordion/Accordion.module.css';

defineOptions({ inheritAttrs: false });

export interface AccordionSectionProps {
  /** Inside an Accordion: identifies the section in `open` / `defaultOpen` / `change`. */
  value?: string | undefined;
  /** The header text. The `title` slot can hold richer words. */
  title?: string | undefined;
  /** A second line under the title. Also a slot. */
  subtitle?: string | undefined;
  /** A quiet line under the title that holds its own parts: a topic Badge, a reading time. Also a slot. */
  meta?: string | undefined;
  /** Shown under the title of a disabled section ("Available on Business"). Also a slot. */
  note?: string | undefined;
  /** The disclosure mark. Default `chevron` (or the Accordion's). */
  mark?: AccordionMark | undefined;
  /** Default `plain` (or the Accordion's). */
  markFace?: AccordionMarkFace | undefined;
  /** Where the mark sits. At the `start` it takes the lead's place. Default `end` (or the Accordion's). */
  markPosition?: 'start' | 'end' | undefined;
  /** A still icon in place of the mark (a lock on a disabled section). */
  markIcon?: IconSource | undefined;
  /** The size of the mark's glyph in px. Default 20 (16 inside the round `plus`). */
  markSize?: number | undefined;
  /** The stroke of the mark's glyph, on the icon's 24 grid. Default 1.6. */
  markStroke?: number | undefined;
  /** The rail look: the lead sits in a round bullet, and opening fills it and draws a line down beside the answer. */
  rail?: boolean | undefined;
  /** `start` top-aligns lead, trailing and mark with the first line of a title that may wrap. Default `center` (or the Accordion's); `start` on the rail. */
  align?: 'center' | 'start' | undefined;
  /** The hairline under the section. Default true (or the Accordion's). */
  divider?: boolean | undefined;
  /** The answer also fades as it opens and shuts. */
  fade?: boolean | undefined;
  /** On its own (no Accordion around it): open or shut. Pair it with `toggle`. */
  open?: boolean | undefined;
  /** On its own: open at the start. Default false. */
  defaultOpen?: boolean | undefined;
  /** Stays shut, says why in `note` and keeps its tab stop. */
  disabled?: boolean | undefined;
  /** The element of the section. Default `div`. */
  as?: 'div' | 'section' | 'article' | 'li' | undefined;
  /** The heading that holds the header button. Default 3 (or the Accordion's). */
  headingLevel?: 2 | 3 | 4 | 5 | 6 | undefined;
  /** Id of the header button. Made up when left out. */
  headerId?: string | undefined;
  /** Id of the answer region. Made up when left out. */
  panelId?: string | undefined;
  /** More attributes for the header button (`data-*`, `aria-description`, a key handler, a `ref`). */
  headerProps?: AccordionHeaderProps | undefined;
  /** More attributes for the folding region (a class, `onTransitionend`). */
  panelProps?: AccordionPanelProps | undefined;
  /** A class for the heading around the header button. */
  headingClassName?: string | undefined;
  /** A class for the header button. */
  headerClassName?: string | undefined;
  /** Wraps the folding region in a box with this class (a recessed tray under the header). */
  panelWrapperClassName?: string | undefined;
  /** A class for the box around the answer. */
  contentClassName?: string | undefined;
}

/**
 * AccordionSection: one section of an Accordion. A heading that holds the only button (with
 * `aria-expanded`), and under it a region that folds open. The header has a lead slot, a title
 * with a subtitle, a meta line and a note, a trailing slot and the mark; the answer takes any
 * content. Inside an Accordion it follows the Accordion's open state through `value`; on its
 * own it is driven with `open` / `toggle`.
 */
const props = withDefaults(defineProps<AccordionSectionProps>(), {
  value: undefined,
  title: undefined,
  subtitle: undefined,
  meta: undefined,
  note: undefined,
  mark: undefined,
  markFace: undefined,
  markPosition: undefined,
  markIcon: undefined,
  markSize: undefined,
  markStroke: 1.6,
  rail: undefined,
  align: undefined,
  divider: undefined,
  fade: false,
  open: undefined,
  defaultOpen: false,
  disabled: false,
  as: 'div',
  headingLevel: undefined,
  headerId: undefined,
  panelId: undefined,
  headerProps: undefined,
  panelProps: undefined,
  headingClassName: undefined,
  headerClassName: undefined,
  panelWrapperClassName: undefined,
  contentClassName: undefined,
});
const emit = defineEmits<{
  /** Fires with the next state when the header is pressed. */
  toggle: [open: boolean];
}>();
const slots = defineSlots<{
  /** Replaces `title`. */
  title?(): unknown;
  /** Replaces `subtitle`. */
  subtitle?(): unknown;
  /** Replaces `meta`. */
  meta?(): unknown;
  /** Replaces `note`. */
  note?(): unknown;
  /** In front of the title: a row number (IndexNumber), an icon, a read tick. Keep it non-interactive. */
  lead?(): unknown;
  /** After the text, before the mark: a Badge, a price, a time. Keep it non-interactive. */
  trailing?(): unknown;
  /** Replaces the whole header button with your own (a DisclosureRow): give it `headerId` and point its `aria-controls` at `panelId`. */
  header?(): unknown;
  /** The answer: any content. */
  default?(): unknown;
}>();

const group = inject(AccordionContext, null);
const uid = useId();
const openState = ref(props.defaultOpen);
const inGroup = computed(() => group != null && props.value !== undefined);
const isOpen = computed(() => props.open ?? (inGroup.value ? group!.value.isOpen(props.value as string) : openState.value));
const mark = computed(() => props.mark ?? group?.value.mark ?? 'chevron');
const markFace = computed(() => props.markFace ?? group?.value.markFace ?? 'plain');
const atStart = computed(() => (props.markPosition ?? group?.value.markPosition ?? 'end') === 'start');
const rail = computed(() => props.rail ?? group?.value.rail ?? false);
const align = computed(() => props.align ?? (rail.value ? 'start' : (group?.value.align ?? 'center')));
const divider = computed(() => props.divider ?? group?.value.divider ?? true);
const level = computed(() => props.headingLevel ?? group?.value.headingLevel ?? 3);
const hid = computed(() => props.headerId ?? `${uid}-h`);
const pid = computed(() => props.panelId ?? `${uid}-p`);
const glyph = computed(() => props.markSize ?? (mark.value === 'plus' ? 16 : 20));
const hasMark = computed(() => mark.value !== 'none' || props.markIcon !== undefined);

/** No element of its own: the folding region sits straight in the section unless a wrapper class asks for a box. */
const PassThrough = (_: object, ctx: { slots: { default?: () => unknown } }) => ctx.slots.default?.();
PassThrough.inheritAttrs = false;

/** The mark: a still icon, the chevron, or the plus that folds into a minus. */
const MarkGlyph = () => {
  if (!hasMark.value) return null;
  const glyphNode =
    props.markIcon !== undefined
      ? h(IconBase, { icon: props.markIcon, size: glyph.value, strokeWidth: props.markStroke })
      : mark.value === 'chevron'
        ? h(IconBase, { icon: iconChevronDown, size: glyph.value, strokeWidth: props.markStroke, class: styles.chevron })
        : h(IconBase, { color: null, icon: iconPlusMinus, size: glyph.value, strokeWidth: props.markStroke, class: clsx(styles.plusMinus, mark.value === 'plusMinus' && styles.turn) });
  return h('span', { class: clsx(styles.mark, markFace.value === 'soft' && styles.soft), 'aria-hidden': 'true' }, [glyphNode]);
};

function press(event: MouseEvent) {
  const own = props.headerProps?.onClick;
  if (typeof own === 'function') (own as (e: MouseEvent) => void)(event);
  if (event.defaultPrevented || props.disabled) return;
  const next = !isOpen.value;
  if (inGroup.value) group!.value.toggle(props.value as string);
  else if (props.open === undefined) openState.value = next;
  emit('toggle', next);
}
</script>

<template>
  <component
    :is="props.as"
    v-bind="$attrs"
    :class="
      clsx(
        styles.item,
        isOpen && styles.open,
        props.disabled && styles.off,
        !divider && styles.flat,
        align === 'start' && styles.alignStart,
        rail && styles.rail,
        mark === 'plus' && styles.round,
      )
    "
    :data-open="isOpen ? '' : undefined"
  >
    <component :is="`h${level}`" :class="clsx(styles.heading, props.headingClassName)">
      <slot v-if="slots.header" name="header" />
      <button
        v-else
        v-bind="props.headerProps"
        :id="hid"
        type="button"
        :class="clsx(styles.header, props.headerClassName)"
        data-accordion-header=""
        :aria-expanded="isOpen"
        :aria-controls="pid"
        :aria-disabled="props.disabled ? true : undefined"
        @click="press"
      >
        <span v-if="slots.lead || (atStart && hasMark)" :class="styles.lead">
          <span v-if="rail" :class="styles.node">
            <slot v-if="slots.lead" name="lead" />
            <MarkGlyph v-else />
          </span>
          <template v-else>
            <slot v-if="slots.lead" name="lead" />
            <MarkGlyph v-else />
          </template>
        </span>
        <span :class="styles.text">
          <span :class="styles.title"><slot name="title">{{ props.title }}</slot></span>
          <span v-if="slots.subtitle || props.subtitle != null" :class="styles.subtitle"><slot name="subtitle">{{ props.subtitle }}</slot></span>
          <span v-if="slots.meta || props.meta != null" :class="styles.meta"><slot name="meta">{{ props.meta }}</slot></span>
          <span v-if="props.disabled && (slots.note || props.note != null)" :class="styles.note"><slot name="note">{{ props.note }}</slot></span>
        </span>
        <span v-if="slots.trailing" :class="styles.trailing"><slot name="trailing" /></span>
        <MarkGlyph v-if="!atStart" />
      </button>
    </component>
    <component :is="props.panelWrapperClassName != null ? 'div' : PassThrough" :class="props.panelWrapperClassName">
      <Fold v-bind="props.panelProps" :id="pid" :open="isOpen" :fade="props.fade || props.panelProps?.fade === true" role="region" :aria-labelledby="hid">
        <div :class="clsx(styles.content, props.contentClassName)"><slot /></div>
      </Fold>
    </component>
    <span v-if="rail" :class="styles.thread" aria-hidden="true" />
  </component>
</template>
