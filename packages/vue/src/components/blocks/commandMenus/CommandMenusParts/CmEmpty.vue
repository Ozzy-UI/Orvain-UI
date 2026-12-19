<script setup lang="ts">
import CommandMenuEmpty from '../../../CommandMenu/CommandMenuEmpty.vue';

/** The empty state: the isometric picture, then what is missing and what to try. */
defineProps<{ title: string; help: string }>();
</script>

<template>
  <CommandMenuEmpty :title="title" :description="help" />
</template>
