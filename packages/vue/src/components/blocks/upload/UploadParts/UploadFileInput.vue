<script setup lang="ts">
import { ref } from 'vue';
import FileInputTrigger from '../../../FileInputTrigger/FileInputTrigger.vue';

/** The hidden file input behind a picker button; `open()` clicks it. Internal to the upload blocks. */
defineProps<{ accept: readonly string[]; multiple: boolean }>();
const emit = defineEmits<{ pick: [files: File[]] }>();
const trigger = ref<{ open: () => void } | null>(null);
defineExpose({ open: () => trigger.value?.open() });
</script>

<template>
  <FileInputTrigger ref="trigger" :accept="accept.map((a) => `.${a}`).join(',')" :multiple="multiple" @files="emit('pick', $event)" />
</template>
