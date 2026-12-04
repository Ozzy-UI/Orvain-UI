<script setup lang="ts">
import { computed } from 'vue';
import { highlightParts } from '@orvain/utils';
import Highlight from '../Highlight/Highlight.vue';

export interface CommandMenuMatchProps {
  /** The text. */
  text: string;
  /** The search text whose first match is set in bold. */
  query?: string | undefined;
}

const props = withDefaults(defineProps<CommandMenuMatchProps>(), { query: undefined });
const parts = computed(() => highlightParts(props.text, props.query ?? ''));
</script>

<template>
  <template v-for="(p, i) in parts" :key="i">
    <Highlight v-if="p.match" tone="strong">{{ p.text }}</Highlight>
    <span v-else>{{ p.text }}</span>
  </template>
</template>
