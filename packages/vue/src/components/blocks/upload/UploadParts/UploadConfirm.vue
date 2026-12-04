<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import UploadBtn from './UploadBtn.vue';
import styles from '@orvain/styles/components/blocks/upload/UploadParts/UploadParts.module.css';

/** An inline "are you sure": focus goes to Cancel, Escape cancels. Internal to the upload blocks. */
const props = defineProps<{ question: string; detail?: string; okLabel: string; cancelLabel: string }>();
const emit = defineEmits<{ ok: []; cancel: [] }>();
const root = ref<HTMLElement | null>(null);
let timer: ReturnType<typeof setTimeout> | undefined;
onMounted(() => {
  timer = setTimeout(() => root.value?.querySelector<HTMLElement>('button')?.focus({ preventScroll: true }), 30);
});
onBeforeUnmount(() => clearTimeout(timer));
const onKey = (e: KeyboardEvent) => {
  if (e.key === 'Escape') {
    e.preventDefault();
    e.stopPropagation();
    emit('cancel');
  }
};
</script>

<template>
  <!-- the group only catches Escape for the buttons inside it -->
  <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -->
  <div ref="root" :class="styles.cfm" role="group" @keydown="onKey">
    <div :class="styles.cfmQ">
      {{ props.question }}<template v-if="props.detail"> <span>{{ props.detail }}</span></template>
    </div>
    <div :class="styles.cfmBtns">
      <UploadBtn size="sm" tone="sec" @click="emit('cancel')">{{ props.cancelLabel }}</UploadBtn>
      <UploadBtn size="sm" tone="danger" @click="emit('ok')">{{ props.okLabel }}</UploadBtn>
    </div>
  </div>
</template>
