<script setup lang="ts">
import { computed } from 'vue';
import { enEditorCodeSnippet } from '@orvain/utils';
import { useMessages } from '../../internal/useMessages';
import styles from '@orvain/styles/components/DiffStat/DiffStat.module.css';

export interface DiffStatProps {
  /** Lines added, shown as `+N` in the success colour. */
  additions: number;
  /** Lines removed, shown as `−N` in the error colour. */
  deletions: number;
  /** Accessible name. Default `editor.codeSnippet.diffStat` ("N lines added, M lines removed"). */
  label?: string | undefined;
}

const t = useMessages(enEditorCodeSnippet);
const props = withDefaults(defineProps<DiffStatProps>(), { label: undefined });

/**
 * DiffStat — "+12 −3": the lines a change adds and removes, in tabular
 * figures. Sits in a code header, a checkpoint row or a file list. Colours,
 * gap, size and weight can be set through the `--diff-stat-*` variables on `class`.
 */
const name = computed(() => props.label ?? t('editor.codeSnippet.diffStat', { additions: props.additions, deletions: props.deletions }));
</script>

<template>
  <span role="img" :aria-label="name" :class="styles.root">
    <span :class="styles.add" aria-hidden="true">{{ `+${additions}` }}</span>
    <span :class="styles.del" aria-hidden="true">{{ `−${deletions}` }}</span>
  </span>
</template>
