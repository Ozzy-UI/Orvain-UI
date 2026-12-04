<script setup lang="ts">
import { computed, ref } from 'vue';
import { clsx } from 'clsx';
import { iconChevronDown, iconPlusMinus } from '@orvain/icons';
import IconBase from '../Icon/IconBase.vue';
import Text from '../Text/Text.vue';
import styles from '@orvain/styles/components/DisclosureRow/DisclosureRow.module.css';

/**
 * DisclosureRow: the one button that opens and closes the content under it. A leading slot,
 * a title with an optional second line, quiet end text, a trailing slot and a mark that turns.
 * It carries `aria-expanded` and, with `controls`, points at the content (use Fold for it).
 * Sizes run from an inline line of small text to a tall card header.
 */
/** Row height and type: `xs` an inline line of small text, `sm` 36, `md` 40, `lg` 48, `xl` a 64 card header. */
export type DisclosureRowSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
/** The mark that shows open or closed: a `chevron` that turns, a `plus` that folds into a minus,
 *  `plusFilled` (the same on a round ink disc) or `none`. */
export type DisclosureRowMark = 'chevron' | 'plus' | 'plusFilled' | 'none';
/** `wash`: a soft tint on hover and press. `plain`: no tint, only the mark darkens. */
export type DisclosureRowLook = 'wash' | 'plain';

export interface DisclosureRowProps {
  /** The words of the row. The `title` slot can hold richer words. */
  title?: string | undefined;
  /** A second, quieter line under the title. Also a slot. */
  description?: string | undefined;
  /** Quiet text at the end, before the mark: a count, a time, a summary. Also a slot. */
  meta?: string | undefined;
  /** Controlled: open or closed. Pair it with `update:open` (`v-model:open`). */
  open?: boolean | undefined;
  /** Open at the start. Default false. */
  defaultOpen?: boolean | undefined;
  /** Id of the content the row opens (a Fold), for `aria-controls`. */
  controls?: string | undefined;
  /** Default `md`. */
  size?: DisclosureRowSize | undefined;
  /** Default `chevron`. */
  mark?: DisclosureRowMark | undefined;
  /** Where the mark sits. At the `start` a chevron points along the line while closed and down while open. Default `end`. */
  markPosition?: 'start' | 'end' | undefined;
  /** Default `wash`. */
  look?: DisclosureRowLook | undefined;
  /** `muted` draws the title in the secondary ink until hover ("Show 4 earlier"). Default `default`. */
  tone?: 'default' | 'muted' | undefined;
  /** Hugs its content instead of filling the line. */
  inline?: boolean | undefined;
  /** No side padding: the row lines up with the content around it. */
  flush?: boolean | undefined;
  /** Top-aligns the leading slot and the mark with the first line. Default `center`. */
  align?: 'center' | 'start' | undefined;
  /** Centres the content in the row ("Show 3 more"). Default `start`. */
  justify?: 'start' | 'center' | undefined;
  /** Keeps the title on one line, cut with an ellipsis. */
  truncate?: boolean | undefined;
  /** Stays closed and keeps its tab stop; say why in `description`. */
  disabled?: boolean | undefined;
}

const props = withDefaults(defineProps<DisclosureRowProps>(), {
  title: undefined,
  description: undefined,
  meta: undefined,
  open: undefined,
  defaultOpen: false,
  controls: undefined,
  size: 'md',
  mark: 'chevron',
  markPosition: 'end',
  look: 'wash',
  tone: 'default',
  inline: false,
  flush: false,
  align: 'center',
  justify: 'start',
  truncate: false,
  disabled: false,
});
const emit = defineEmits<{
  /** Fires with the next state when the row is pressed (`v-model:open`). */
  'update:open': [open: boolean];
  /** Fires with the next state when the row is pressed. */
  openChange: [open: boolean];
}>();
defineSlots<{
  /** Replaces `title`. */
  title?(): unknown;
  /** Replaces `description`. */
  description?(): unknown;
  /** In front of the title: an icon, an avatar, a stack of faces, a step node. */
  leading?(): unknown;
  /** Replaces `meta`. */
  meta?(): unknown;
  /** After the text, before the mark: a Badge, a Tag, a status. */
  trailing?(): unknown;
}>();

const TITLE: Record<DisclosureRowSize, { size: 12 | 14 | 16; weight: 'medium' | 'semiBold' }> = {
  xs: { size: 12, weight: 'medium' },
  sm: { size: 14, weight: 'medium' },
  md: { size: 14, weight: 'semiBold' },
  lg: { size: 16, weight: 'semiBold' },
  xl: { size: 16, weight: 'semiBold' },
};

const s = styles as Record<string, string | undefined>;
const openState = ref(props.defaultOpen);
const isOpen = computed(() => props.open ?? openState.value);
const type = computed(() => TITLE[props.size]);
const big = computed(() => props.size === 'lg' || props.size === 'xl');

function press(event: MouseEvent) {
  if (event.defaultPrevented || props.disabled) return;
  const next = !isOpen.value;
  if (props.open === undefined) openState.value = next;
  emit('update:open', next);
  emit('openChange', next);
}
</script>

<template>
  <button
    type="button"
    :class="
      clsx(
        styles.root,
        s[`size-${props.size}`],
        props.look === 'wash' && styles.wash,
        props.tone === 'muted' && styles.muted,
        props.inline && styles.inline,
        props.flush && styles.flush,
        props.align === 'start' && styles.alignStart,
        props.justify === 'center' && styles.justifyCenter,
        props.markPosition === 'start' && styles.markStart,
      )
    "
    :data-open="isOpen ? '' : undefined"
    :aria-expanded="isOpen"
    :aria-controls="props.controls"
    :aria-disabled="props.disabled ? true : undefined"
    @click="press"
  >
    <span
      v-if="props.mark !== 'none' && props.markPosition === 'start'"
      :class="clsx(styles.mark, props.mark === 'plusFilled' && styles.plusFilled)"
      aria-hidden="true"
    >
      <IconBase v-if="props.mark === 'chevron'" :icon="iconChevronDown" :size="big ? 20 : 16" :stroke-width="1.6" :class="styles.chevron" />
      <IconBase v-else :color="null" :icon="iconPlusMinus" :size="16" :stroke-width="1.6" :class="styles.plusMinus" />
    </span>
    <span v-if="$slots.leading" :class="styles.leading"><slot name="leading" /></span>
    <span :class="styles.text">
      <Text as="span" :size="type.size" :weight="type.weight" tone="inherit" :truncate="props.truncate" :class="styles.title">
        <slot name="title">{{ props.title }}</slot>
      </Text>
      <Text v-if="$slots.description || props.description != null" as="span" :size="props.size === 'xl' ? 14 : 12" tone="secondary" :class="styles.description">
        <slot name="description">{{ props.description }}</slot>
      </Text>
    </span>
    <Text v-if="$slots.meta || props.meta != null" as="span" :size="big ? 14 : 12" tone="muted" numeric :class="styles.meta">
      <slot name="meta">{{ props.meta }}</slot>
    </Text>
    <span v-if="$slots.trailing" :class="styles.trailing"><slot name="trailing" /></span>
    <span
      v-if="props.mark !== 'none' && props.markPosition === 'end'"
      :class="clsx(styles.mark, props.mark === 'plusFilled' && styles.plusFilled)"
      aria-hidden="true"
    >
      <IconBase v-if="props.mark === 'chevron'" :icon="iconChevronDown" :size="big ? 20 : 16" :stroke-width="1.6" :class="styles.chevron" />
      <IconBase v-else :color="null" :icon="iconPlusMinus" :size="16" :stroke-width="1.6" :class="styles.plusMinus" />
    </span>
  </button>
</template>
