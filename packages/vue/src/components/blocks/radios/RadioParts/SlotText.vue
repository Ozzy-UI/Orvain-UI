<script setup lang="ts">
import { computed } from 'vue';
import { slotParts } from '@orvain/utils';

/** A translated sentence whose slots (built with `slot()`) are shown bold with the given values. */
const props = defineProps<{ text: string; values: Record<string, string> }>();
const parts = computed(() => slotParts(props.text));
</script>

<template>
  <template v-for="(p, i) in parts" :key="i"><b v-if="typeof p !== 'string'">{{ values[p.slot] }}</b><template v-else>{{ p }}</template></template>
</template>
