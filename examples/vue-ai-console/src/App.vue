<script setup lang="ts">
import { ToastProvider } from '@orvain/vue';
import ConsolePage from './ConsolePage.vue';
</script>

<template>
  <ToastProvider>
    <ConsolePage />
  </ToastProvider>
</template>
