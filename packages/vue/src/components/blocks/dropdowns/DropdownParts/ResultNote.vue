<script setup lang="ts">
import FlatButton from '../../../FlatButton/FlatButton.vue';
import SavedNote from '../../../SavedNote/SavedNote.vue';

/** What ran, under the button: the shared SavedNote `chip` with an optional Undo. */
defineProps<{
  toast: { id: number; message: string; undo: boolean; undone: boolean } | null;
  undoLabel: string;
}>();
const emit = defineEmits<{ undo: [] }>();
</script>

<template>
  <SavedNote v-if="toast" :key="toast.id" variant="chip">
    <template #label><b>{{ toast.message }}</b></template>
    <template v-if="toast.undo" #action>
      <FlatButton pill size="xs" variant="secondary" intent="neutral" :left-icon="false" :right-icon="false" @click="emit('undo')">{{ undoLabel }}</FlatButton>
    </template>
  </SavedNote>
</template>
