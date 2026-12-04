<script setup lang="ts">
import { enDataUpload } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import styles from '@orvain/styles/components/blocks/upload/UploadFieldBlock/UploadFieldBlock.module.css';
import { VisuallyHidden } from '../../../VisuallyHidden';

/** Label with an optional required star, and one hint line. Internal to the upload field blocks. */
const props = withDefaults(defineProps<{ id: string; label: string; hint?: string | undefined; required?: boolean | undefined }>(), { hint: undefined, required: true });
const t = useMessages(enDataUpload);
</script>

<template>
  <div :class="styles.flab">
    <span :id="`${props.id}-fl`" :class="styles.fl">
      {{ props.label }}
      <template v-if="props.required">
        <span :class="styles.req" aria-hidden="true"> *</span>
        <VisuallyHidden>{{ t('data.upload.required') }}</VisuallyHidden>
      </template>
    </span>
    <span v-if="props.hint" :id="`${props.id}-fh`" :class="styles.fh">{{ props.hint }}</span>
  </div>
</template>
