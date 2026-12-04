<script setup lang="ts">
import styles from '@orvain/styles/components/blocks/textareas/TextAreaBlocks/TextAreaBlocks.module.css';
import FieldHintText from '../../../FieldHintText/FieldHintText.vue';

/** The error message under a block's box: always rendered, so a message that appears later is announced. */
defineProps<{ id: string; error?: boolean; errorText?: string; disabled?: boolean }>();
</script>

<template>
  <FieldHintText :id="id" :class="styles.errHint" :state="disabled ? 'disabled' : 'error'" :hint="error ? errorText : undefined" />
</template>
