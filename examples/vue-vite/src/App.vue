<script setup lang="ts">
import { ToastProvider } from '@orvain/vue';
import SettingsPage from './SettingsPage.vue';
</script>

<template>
  <ToastProvider>
    <SettingsPage />
  </ToastProvider>
</template>
