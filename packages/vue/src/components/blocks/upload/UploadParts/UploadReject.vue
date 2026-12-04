<script setup lang="ts">
import { enDataUpload, type UploadRejected } from '@orvain/utils';
import IconBase from '../../../Icon/IconBase.vue';
import { useMessages } from '../../../../internal/useMessages';
import UploadIconBtn from './UploadIconBtn.vue';
import { uploadIcons } from './icons';
import { useRefusalText } from './useRefusalText';
import styles from '@orvain/styles/components/blocks/upload/UploadParts/UploadParts.module.css';

/** A quiet callout naming each refused file and why. Internal to the upload blocks. */
const props = defineProps<{ refused: UploadRejected[] }>();
const emit = defineEmits<{ dismiss: [] }>();
const t = useMessages(enDataUpload);
const why = useRefusalText();
const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
</script>

<template>
  <div :class="styles.rej" role="alert">
    <span :class="styles.rejIcon"><IconBase :icon="uploadIcons.warn" :size="16" /></span>
    <div :class="styles.rejText">
      <template v-if="props.refused.length === 1 && props.refused[0]">
        <b>{{ props.refused[0].name }}</b> {{ t('data.upload.wasntAdded') }} {{ why(props.refused[0]) }}.
      </template>
      <template v-else>
        {{ t('data.upload.manyNotAdded', { count: props.refused.length }) }}
        <span v-for="(r, i) in props.refused" :key="r.name + i">{{ i ? ', ' : '' }}<b>{{ r.name }}</b> ({{ lower(why(r)) }})</span>.
      </template>
    </div>
    <UploadIconBtn size="xs" :icon="uploadIcons.close" :label="t('data.upload.dismiss')" @click="emit('dismiss')" />
  </div>
</template>
