<script setup lang="ts">
import { computed } from 'vue';
import { clsx } from 'clsx';
import { enDataUpload, uploadEta, uploadFormatBytes } from '@orvain/utils';
import IconButton from '../../../IconButton/IconButton.vue';
import Image from '../../../Image/Image.vue';
import Text from '../../../Text/Text.vue';
import { useMessages } from '../../../../internal/useMessages';
import ListTip from '../../lists/ListParts/ListTip.vue';
import UploadFileName from '../UploadParts/UploadFileName.vue';
import UploadRing from '../UploadParts/UploadRing.vue';
import { uploadIcons } from '../UploadParts/icons';
import { useEtaText } from '../UploadParts/useEtaText';
import { useUploadJob } from '../UploadParts/useUploadJob';
import type { UploadEntry } from '../UploadParts/useUploadEntries';
import parts from '@orvain/styles/components/blocks/upload/UploadParts/UploadParts.module.css';
import styles from '@orvain/styles/components/blocks/upload/UploadFieldBlock/UploadFieldBlock.module.css';

/** One picture in the upload field: ring and percent while it sends, replace and remove on hover or focus. Internal. */
const props = defineProps<{ entry: UploadEntry }>();
const emit = defineEmits<{ replace: []; remove: [] }>();
const t = useMessages(enDataUpload);
const eta = useEtaText();
const s = useUploadJob(() => props.entry.job);
const meta = computed(() => {
  const v = s.value;
  if (v.state === 'done') return uploadFormatBytes(v.size);
  if (v.state === 'failed') return `${t('data.upload.failed')} · ${v.reason}`;
  return `${Math.round(v.pct)}% · ${eta(uploadEta(v.etaSeconds))}`;
});
</script>

<template>
  <div :class="styles.pvi" role="listitem" :aria-label="s.name">
  <div :class="styles.pv" :data-state="s.state">
    <Image v-if="props.entry.url" :src="props.entry.url" alt="" loading="eager" fill />
    <span :class="styles.pvRing" aria-hidden="true">
      <UploadRing :size="40" :stroke-width="3" :pct="s.pct" on-dark />
      <b :class="parts.num">{{ Math.round(s.pct) }}%</b>
    </span>
    <span :class="styles.pva">
      <ListTip :label="t('data.upload.replace')">
        <IconButton :size="28" shape="round" look="frosted" :icon="uploadIcons.refresh" :aria-label="t('data.upload.replaceFile', { name: s.name })" @click="emit('replace')" />
      </ListTip>
      <ListTip :label="t('data.upload.remove')">
        <IconButton :size="28" shape="round" look="frosted" :icon="uploadIcons.trash" :aria-label="t('data.upload.removeFile', { name: s.name })" @click="emit('remove')" />
      </ListTip>
    </span>
  </div>
  <span :class="styles.pvText">
    <Text as="span" :size="14" weight="semiBold" tone="primary" leading="snug" :class="styles.pvName"><UploadFileName :name="s.name" /></Text>
    <Text as="span" :size="12" weight="medium" tone="muted" numeric :class="clsx(styles.pvMeta, parts.num)">{{ meta }}</Text>
  </span>
  </div>
</template>
