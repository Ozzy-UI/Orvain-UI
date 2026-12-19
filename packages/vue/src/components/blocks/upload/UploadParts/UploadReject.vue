<script setup lang="ts">
import { enDataUpload, type UploadRejected } from '@orvain/utils';
import Alert from '../../../Alert/Alert.vue';
import { useMessages } from '../../../../internal/useMessages';
import { useRefusalText } from './useRefusalText';
import styles from '@orvain/styles/components/blocks/upload/UploadParts/UploadParts.module.css';

/** The DS Alert (wash look, error intent) naming each refused file and why. Internal to the upload blocks. */
const props = defineProps<{ refused: UploadRejected[] }>();
const emit = defineEmits<{ dismiss: [] }>();
const t = useMessages(enDataUpload);
const why = useRefusalText();
const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
</script>

<template>
  <Alert look="wash" intent="error" role="alert" :class="styles.rej" @dismiss="emit('dismiss')">
    <template v-if="props.refused.length === 1 && props.refused[0]">
      <b>{{ props.refused[0].name }}</b> {{ t('data.upload.wasntAdded') }} {{ why(props.refused[0]) }}.
    </template>
    <template v-else>
      {{ t('data.upload.manyNotAdded', { count: props.refused.length }) }}
      <span v-for="(r, i) in props.refused" :key="r.name + i">{{ i ? ', ' : '' }}<b>{{ r.name }}</b> ({{ lower(why(r)) }})</span>.
    </template>
  </Alert>
</template>
