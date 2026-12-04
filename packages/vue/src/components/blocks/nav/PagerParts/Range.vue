<script setup lang="ts">
import { formatPageCount } from '@orvain/utils';
import { NarrowDash } from '../../../NarrowDash';
import RollText from '../../../RollText/RollText.vue';

/** A range of page counts with the narrow dash: 181–200. `roll`: the two numbers roll into place when they change. */
defineProps<{ from: number; to: number; roll?: 'up' | 'down' }>();
</script>

<template>
  <RollText v-if="roll" :value="formatPageCount(from)" :direction="roll" /><template v-else>{{ formatPageCount(from) }}</template
  ><NarrowDash /><RollText v-if="roll" :value="formatPageCount(to)" :direction="roll" /><template v-else>{{ formatPageCount(to) }}</template>
</template>
