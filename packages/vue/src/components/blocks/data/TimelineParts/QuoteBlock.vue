<script setup lang="ts">
import { useId } from 'vue';
import { clsx } from 'clsx';
import { enCommon } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import { useControllableState } from '../../../../internal/useControllableState';
import MentionChip from './MentionChip.vue';
import styles from '@orvain/styles/components/blocks/data/TimelineParts/QuoteBlock.module.css';

/** A piece of a quote: text, or `{ mention }` for an inline @name. */
export type QuotePart = string | { mention: string };

/**
 * QuoteBlock — a quoted message on a surface-softer panel with a neutral bar at the start.
 * Mentions inside are MentionChips; an optional "Show more" opens a clamped text.
 */
export interface QuoteBlockProps {
  /** The quote as text and mentions. Use the default slot for anything else. */
  parts?: QuotePart[];
  /** Adds a "Show more" toggle that clamps the text to `lines`. Default false. */
  expandable?: boolean;
  /** Lines kept while closed. Default 3. */
  lines?: number;
  /** Controlled (v-model:expanded): the full text shows. */
  expanded?: boolean | undefined;
  /** Uncontrolled starting state. Default false. */
  defaultExpanded?: boolean;
  moreLabel?: string;
  lessLabel?: string;
}

const props = withDefaults(defineProps<QuoteBlockProps>(), {
  parts: undefined,
  expandable: false,
  lines: 3,
  expanded: undefined,
  defaultExpanded: false,
  moreLabel: undefined,
  lessLabel: undefined,
});
const t = useMessages(enCommon);
const emit = defineEmits<{
  'update:expanded': [expanded: boolean];
  expandedChange: [expanded: boolean];
}>();
defineSlots<{
  /** Quote content after `parts`. */
  default?(): unknown;
  /** Who said it, under the text. */
  cite?(): unknown;
}>();

const textId = useId();
const [expanded, setExpanded] = useControllableState({
  value: () => props.expanded,
  defaultValue: props.defaultExpanded,
  onChange: (next) => {
    emit('update:expanded', next);
    emit('expandedChange', next);
  },
  name: 'QuoteBlock expanded',
});
</script>

<template>
  <blockquote :class="styles.root" :style="{ '--quote-lines': props.lines }">
    <p :id="textId" :class="clsx(styles.text, props.expandable && !expanded && styles.clamped)">
      <template v-for="(part, i) in props.parts ?? []" :key="i">
        <template v-if="typeof part === 'string'">{{ part }}</template>
        <MentionChip v-else :name="part.mention" />
      </template>
      <slot />
    </p>
    <cite v-if="$slots.cite" :class="styles.cite"><slot name="cite" /></cite>
    <FlatButton
      v-if="props.expandable"
      variant="quiet"
      intent="neutral"
      size="3xs"
      pill
      :left-icon="false"
      :right-icon="false"
      :aria-expanded="expanded"
      :aria-controls="textId"
      @click="setExpanded(!expanded)"
    >
      {{ expanded ? (props.lessLabel ?? t('common.showLess')) : (props.moreLabel ?? t('common.showMore')) }}
    </FlatButton>
  </blockquote>
</template>
