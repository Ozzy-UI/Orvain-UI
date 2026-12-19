<script lang="ts">
import type { Component } from 'vue';

export interface AiRevealProps {
  /** The text. `**bold**` runs are set in <b>. */
  text: string;
  /** New words fade in and settle (a stream, or a block arriving). Off shows the same words with no motion. Default true. */
  active?: boolean;
  /** The element to render. Default `span`. */
  as?: string | Component;
}
</script>

<script setup lang="ts">
import { computed, onMounted, onUpdated } from 'vue';
import styles from '@orvain/styles/components/blocks/ai/AiReveal/AiReveal.module.css';

/**
 * AiReveal — the one calm text reveal of the AI blocks. Renders `text` word by
 * word (inline-block spans, with the spaces kept as plain text between them);
 * each new word fades in and settles a few pixels, staggered within the batch
 * that arrived. Words already shown never replay, so it is safe to grow `text`
 * while a reply streams. `**bold**` becomes <b>. Reduced motion: no animation.
 */
const props = withDefaults(defineProps<AiRevealProps>(), { active: true, as: 'span' });

const STAGGER_MAX = 24;
let seen = 0;

interface Part {
  key: string;
  text: string;
  word: boolean;
  i: number;
}
const parsed = computed(() => {
  let n = 0;
  const runs = props.text.split('**').map((run, r) => ({
    key: `r${r}`,
    bold: r % 2 === 1,
    parts: run
      .split(/(\s+)/)
      .filter(Boolean)
      .map((tok, k): Part => {
        const word = !/^\s+$/.test(tok);
        const i = Math.min(Math.max(n - seen, 0), STAGGER_MAX);
        return { key: `${word ? `w${n++}` : 's'}-${k}`, text: tok, word, i };
      }),
  }));
  return { runs, total: n };
});
const remember = () => {
  seen = parsed.value.total;
};
onMounted(remember);
onUpdated(remember);
</script>

<template>
  <component :is="as" :class="styles.root" :data-active="active ? '' : undefined">
    <template v-for="run in parsed.runs" :key="run.key">
      <b v-if="run.bold"><template v-for="p in run.parts" :key="p.key"><span v-if="p.word" :class="styles.word" :style="{ '--i': p.i }">{{ p.text }}</span><template v-else>{{ p.text }}</template></template></b>
      <template v-else><template v-for="p in run.parts" :key="p.key"><span v-if="p.word" :class="styles.word" :style="{ '--i': p.i }">{{ p.text }}</span><template v-else>{{ p.text }}</template></template></template>
    </template>
  </component>
</template>
