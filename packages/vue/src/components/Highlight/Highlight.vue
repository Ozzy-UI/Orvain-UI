<script setup lang="ts">
import { computed } from 'vue';
import { clsx } from 'clsx';
import { chartColorVar, comboMatchRuns, isChartVarPaint, type ChartPaint } from '@orvain/utils';
import styles from '@orvain/styles/components/Highlight/Highlight.module.css';

/** Tint of the highlight: `accent` (the AI purple, in purple ink), `brand` or `neutral` grey;
 *  `insert` (green, underlined) or `delete` (red, struck) for a suggested change;
 *  `flag` (a faint rose wash with a dotted underline) for text someone pointed at as wrong;
 *  `match` (a light yellow wash, the text's own weight) for found text in a search list;
 *  `strong` (bold ink, no wash, padding or corner) for the matched run of a search result;
 *  `underline` (the text's own ink, a 2px brand underline, no wash) for the matched run of a filtered list. */
export type HighlightTone =
  | 'accent'
  | 'brand'
  | 'neutral'
  | 'insert'
  | 'delete'
  | 'flag'
  | 'match'
  | 'strong'
  | 'underline';

/**
 * Highlight — a tinted `<mark>` for a quoted or key run of text. Use it for
 * the passage an answer quotes or a key figure in an insight; it wraps across
 * lines with its padding and radius on every line. With `query` it marks
 * every match of a search in `text` (a search list's rows).
 */
export interface HighlightProps {
  /** Default `accent`; `match` when `query` is set. */
  tone?: HighlightTone;
  /** Paints the mark in a style's own colour instead of `tone`: a palette
   *  colour as its soft tint, or an Orvain token as given
   *  (e.g. `var(--orvain-color-success-surface-subtle)`). Pass token paints
   *  only, never a raw CSS colour. The text turns primary. */
  color?: ChartPaint;
  /** Query mode: marks every occurrence of `query` in `text` (case-insensitive)
   *  and leaves the rest as plain text, inside a `<span>`. An empty query marks nothing. */
  query?: string;
  /** Query mode: the text to search. */
  text?: string;
}

const props = defineProps<HighlightProps>();

defineSlots<{
  /** The highlighted text. */
  default?(): unknown;
}>();

const TONE_CLASS: Record<HighlightTone, string | undefined> = {
  accent: styles.toneAccent,
  brand: styles.toneBrand,
  neutral: styles.toneNeutral,
  insert: styles.toneInsert,
  delete: styles.toneDelete,
  flag: styles.toneFlag,
  match: styles.toneMatch,
  strong: styles.toneStrong,
  underline: styles.toneUnderline,
};

/** Background of a painted mark. */
const paintOf = (color: ChartPaint) => (isChartVarPaint(color) ? color : chartColorVar(color, 'soft'));

const t = computed<HighlightTone>(() => props.tone ?? (props.query != null ? 'match' : 'accent'));
const markClass = computed(() => clsx(styles.root, TONE_CLASS[t.value], props.color && styles.painted));
const markStyle = computed(() => (props.color ? { '--hl-bg': paintOf(props.color) } : undefined));
const runs = computed(() => (props.query != null ? comboMatchRuns(props.text ?? '', props.query, true) : []));
</script>

<template>
  <span v-if="query != null"
    ><template v-for="(r, k) in runs" :key="k"
      ><mark v-if="r.hit" :class="markClass" :style="markStyle" :data-tone="t">{{ r.text }}</mark
      ><template v-else>{{ r.text }}</template></template
    ></span
  >
  <mark v-else :class="markClass" :style="markStyle" :data-tone="t"><slot /></mark>
</template>
