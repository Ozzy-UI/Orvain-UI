<script setup lang="ts">
import { computed } from 'vue';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/Divider/Divider.module.css';

/** `dot`: a 3px round dot between two short facts of a meta line ("3 files · 12s"). It is a `<span>`, so it can sit in a text line. */
export type DividerOrientation = 'horizontal' | 'vertical' | 'dot';
/** `onDark`: a quiet line for a bar that is dark in both themes (between the buttons of a dark toolbar). */
export type DividerTone = 'subtle' | 'faint' | 'onDark'
  /** @deprecated No dark rules: drawn as the subtle hairline. */
  | 'default' | 'strong';
export type DividerInset = 4 | 8 | 12 | 16 | 20 | 24;

export interface DividerProps {
  /** Defaults to horizontal. */
  orientation?: DividerOrientation;
  /** Line colour from the border tokens. Defaults to subtle. A block's own colour goes in `--divider-color`. */
  tone?: DividerTone;
  /** Indent both ends (px). */
  inset?: DividerInset;
  /** @deprecated No effect: dividers are always solid. */
  dashed?: boolean;
  /** Purely visual: hidden from screen readers instead of announced as a separator. Defaults to true. */
  decorative?: boolean;
}

const props = withDefaults(defineProps<DividerProps>(), {
  orientation: 'horizontal',
  tone: 'subtle',
  inset: undefined,
  dashed: false,
  decorative: true,
});

const s = styles as Record<string, string | undefined>;
const classes = computed(() =>
  clsx(s.root, s[props.orientation], s[`tone-${props.tone === 'default' || props.tone === 'strong' ? 'subtle' : props.tone}`], props.inset != null && s[`inset-${props.inset}`]),
);
</script>

<template>
  <component
    :is="props.orientation === 'dot' ? 'span' : 'div'"
    :role="props.decorative ? undefined : 'separator'"
    :aria-orientation="!props.decorative && props.orientation === 'vertical' ? 'vertical' : undefined"
    :aria-hidden="props.decorative ? true : undefined"
    :class="classes"
  />
</template>
