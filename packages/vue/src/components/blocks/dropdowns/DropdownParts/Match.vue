<script setup lang="ts">
import { computed } from 'vue';
import { highlightParts } from '@orvain/utils';
import Highlight from '../../../Highlight/Highlight.vue';

/** Text with the matched part underlined (Highlight `underline`), or a plain `b` that the
 *  row's own type sets (bold in a command row, extra bold in a model row). */
const props = withDefaults(defineProps<{ text: string; query: string; as?: 'mark' | 'b' }>(), {
  as: 'mark',
});
const parts = computed(() => highlightParts(props.text, props.query));
</script>

<template>
  <template v-for="(p, i) in parts" :key="i">
    <b v-if="p.match && as === 'b'">{{ p.text }}</b>
    <Highlight v-else-if="p.match" tone="underline">{{ p.text }}</Highlight>
    <span v-else>{{ p.text }}</span>
  </template>
</template>
