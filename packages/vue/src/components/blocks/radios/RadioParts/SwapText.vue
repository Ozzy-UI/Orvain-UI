<script setup lang="ts">
import NarrowDash from '../../../NarrowDash/NarrowDash.vue';
import { rs } from './styles';

/** Text that settles in with a small rise when it changes. */
defineProps<{ value: string }>();
</script>

<template>
  <span :key="value" :class="rs.sw"><NarrowDash :text="value" /></span>
</template>
