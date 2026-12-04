<script setup lang="ts">
import { computed } from 'vue';
import { authSlots } from '@orvain/utils';

/** A message with some of its words in bold: `We texted a code to {num}.` with `{ num: '+44 …' }`. */
const props = defineProps<{
  /** A message that holds `{name}` slots. */
  text: string;
  /** What each slot says: it is drawn in bold. */
  values: Record<string, string>;
}>();
const parts = computed(() => authSlots(props.text));
</script>

<template>
  <template v-for="(p, i) in parts" :key="i"><b v-if="'slot' in p">{{ props.values[p.slot] ?? '' }}</b><template v-else>{{ p.text }}</template></template>
</template>
