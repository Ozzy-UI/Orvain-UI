<script setup lang="ts">
import { computed } from 'vue';
import styles from '@orvain/styles/components/NarrowDash/NarrowDash.module.css';

/**
 * NarrowDash — an en dash drawn narrow. Satoshi draws its en dash as long as an
 * em dash, so a range ("9:00–10:30", "A–Z") gets one squeezed to about half.
 * Give it `text` to draw every dash in a run of text this way. Attributes land
 * on each dash.
 */
export interface NarrowDashProps {
  /** A text whose en dashes are all drawn narrow ("9:00 – 10:30"). Without it, one dash. */
  text?: string | undefined;
  /** A thin space either side of each dash; a space next to a dash in `text` is taken in. */
  spaced?: boolean | undefined;
  /** Hides the dashes from screen readers; the words either side still read. */
  decorative?: boolean | undefined;
  /** With `text`, only the dashes of a range of figures ("9–5", "$10k–50k") are drawn narrow; other dashes stay as typed. */
  figures?: boolean | undefined;
}

defineOptions({ inheritAttrs: false });
const props = withDefaults(defineProps<NarrowDashProps>(), {
  text: undefined,
  spaced: false,
  decorative: false,
  figures: false,
});
/** Where `text` is cut: every en dash, or (`figures`) one that joins two figures; `spaced` takes in a space either side. */
const dashSplit = (spaced: boolean, figures: boolean) =>
  figures ? (spaced ? /(?<=\d\w*)\s?–\s?(?=\$?\d)/ : /(?<=\d\w*)–(?=\$?\d)/) : spaced ? /\s?–\s?/ : '–';
const parts = computed(() => (props.text === undefined ? [''] : props.text.split(dashSplit(props.spaced, props.figures))));
const lone = computed(() => props.text === undefined);
</script>

<template>
  <template v-for="(part, i) in parts" :key="i"
    ><template v-if="i > 0 || lone"
      ><template v-if="spaced">&thinsp;</template
      ><span v-bind="$attrs" :class="styles.root" :aria-hidden="decorative ? 'true' : undefined">–</span
      ><template v-if="spaced">&thinsp;</template></template
    >{{ part }}</template
  >
</template>
