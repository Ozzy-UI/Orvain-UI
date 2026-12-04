<script setup lang="ts">
import { computed } from 'vue';
import { clsx } from 'clsx';
import Text from '../Text/Text.vue';
import styles from '@orvain/styles/components/IndexNumber/IndexNumber.module.css';

/**
 * IndexNumber: the quiet "01, 02" in front of a row. Tabular figures so a column of them
 * lines up; `active` darkens it with its row.
 */
/** Type size: `sm` 12, `md` 14, `lg` 16, `xl` 18. */
export type IndexNumberSize = 'sm' | 'md' | 'lg' | 'xl';
/** The ink at rest. */
export type IndexNumberTone = 'muted' | 'faint' | 'primary';

export interface IndexNumberProps {
  /** The position: a number is padded with zeros ("01"); text is shown as typed. */
  value: number | string;
  /** How many digits a number is padded to. Default 2. */
  pad?: number | undefined;
  /** Default `sm`. */
  size?: IndexNumberSize | undefined;
  /** Default `muted`. */
  tone?: IndexNumberTone | undefined;
  /** Default `medium`. */
  weight?: 'regular' | 'medium' | 'semiBold' | undefined;
  /** Its row is open or current: the number takes the primary ink. */
  active?: boolean | undefined;
  /** Hides the number from screen readers when the list already numbers its rows. */
  decorative?: boolean | undefined;
}

const props = withDefaults(defineProps<IndexNumberProps>(), {
  pad: 2,
  size: 'sm',
  tone: 'muted',
  weight: 'medium',
  active: false,
  decorative: false,
});

const SIZE = { sm: 12, md: 14, lg: 16, xl: 18 } as const;
const s = styles as Record<string, string | undefined>;
/** The text of an index number: a number padded with zeros, or text as typed. */
const text = computed(() => (typeof props.value === 'number' ? String(props.value).padStart(props.pad, '0') : props.value));
</script>

<template>
  <Text
    as="span"
    :size="SIZE[props.size]"
    :weight="props.weight"
    tone="inherit"
    leading="inherit"
    numeric
    :class="clsx(styles.root, s[`tone-${props.tone}`], props.active && styles.active)"
    :aria-hidden="props.decorative ? true : undefined"
  >
    {{ text }}
  </Text>
</template>
