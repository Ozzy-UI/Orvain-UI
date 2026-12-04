<script setup lang="ts">
import styles from '@orvain/styles/components/Fold/Fold.module.css';

/**
 * Fold — content that opens and closes in place under a toggle: a grid row
 * that grows to its own height. While shut, the content leaves the tab order
 * and screen readers skip it. Point the toggle's `aria-controls` at `id`.
 */
export interface FoldProps {
  /** Open (content shown) or shut. */
  open: boolean;
  /** Id of the fold, for the toggle's `aria-controls`. */
  id?: string | undefined;
  /** The content also fades as it opens and shuts, and is hidden once shut. */
  fade?: boolean | undefined;
}

const props = defineProps<FoldProps>();
defineSlots<{
  /** The content that folds. */
  default?(): unknown;
}>();
</script>

<template>
  <div :id="props.id" :class="styles.root" :data-open="props.open ? '' : undefined" :data-fade="props.fade ? '' : undefined" :inert="!props.open || undefined">
    <div :class="styles.inner"><slot /></div>
  </div>
</template>
