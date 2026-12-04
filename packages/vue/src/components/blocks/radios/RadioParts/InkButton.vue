<script setup lang="ts">
import FlatButton from '../../../FlatButton/FlatButton.vue';

/** A neutral primary pill that can wake or sleep and confirm: `done` shows `doneLabel` with a tick. */
const props = defineProps<{ label: string; doneLabel?: string | undefined; done?: boolean | undefined; disabled?: boolean | undefined }>();
const emit = defineEmits<{ press: [] }>();
function click() {
  if (props.disabled || props.done) return;
  emit('press');
}
</script>

<template>
  <FlatButton
    variant="primary"
    intent="neutral"
    size="sm"
    pill
    :left-icon="false"
    :right-icon="false"
    :done="!!done"
    :done-label="doneLabel"
    :soft-disabled="!!disabled && !done"
    @click="click"
  >
    {{ label }}
  </FlatButton>
</template>
