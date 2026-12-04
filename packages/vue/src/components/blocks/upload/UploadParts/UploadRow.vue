<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue';
import { clsx } from 'clsx';
import { enDataUpload, uploadEta, uploadFormatBytes, uploadFormatPair, uploadSplitName, type UploadJob, type UploadJobSnapshot } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { Badge } from '../../../Badge';
import { RollText } from '../../../RollText';
import { listRollClass } from '../../lists/ListParts/rollClass';
import { useThrottledNumber } from './useThrottledNumber';
import { useUploadJob } from './useUploadJob';
import UploadFileIcon from './UploadFileIcon.vue';
import UploadFileName from './UploadFileName.vue';
import UploadLine from './UploadLine.vue';
import UploadBtn from './UploadBtn.vue';
import UploadIconBtn from './UploadIconBtn.vue';
import UploadConfirm from './UploadConfirm.vue';
import { uploadIcons } from './icons';
import { useEtaText } from './useEtaText';
import styles from '@orvain/styles/components/blocks/upload/UploadParts/UploadParts.module.css';

/**
 * One file as a grey inner card: icon, name over a progress line, a rolling
 * percent, and the actions its state allows (pause, resume, retry, cancel,
 * download, delete). Deleting asks in place. A failure keeps the line where it
 * stopped, names the reason and offers Retry. Internal to the upload blocks.
 */
const props = withDefaults(
  defineProps<{
    job: UploadJob;
    /** Icon tile size, px. */
    iconSize?: number;
    /** Offer Download on a finished file. */
    download?: boolean;
    /** What follows the size once it is done; the default is a green "Uploaded". */
    doneMeta?: (snapshot: UploadJobSnapshot) => string;
    say?: ((message: string) => void) | undefined;
    className?: string;
  }>(),
  { iconSize: 40, download: false, doneMeta: undefined, say: undefined, className: undefined },
);
const emit = defineEmits<{
  /** After the row has left (cancelled, removed or deleted). */
  remove: [id: string];
  download: [id: string];
}>();
defineSlots<{ doneMeta?(props: { snapshot: UploadJobSnapshot }): unknown }>();

const t = useMessages(enDataUpload);
const eta = useEtaText();
const s = useUploadJob(() => props.job);
const shownPct = useThrottledNumber(() => Math.round(s.value.pct));
const asking = ref(false);
const leaving = ref(false);
const line = ref(s.value.state !== 'done');
const root = ref<HTMLElement | null>(null);
let keepFocus = false;
let timer: ReturnType<typeof setTimeout> | undefined;
onBeforeUnmount(() => clearTimeout(timer));

watch(
  () => s.value.state,
  async (state) => {
    clearTimeout(timer);
    if (state !== 'done') line.value = true;
    else timer = setTimeout(() => (line.value = false), 480);
    if (keepFocus) {
      keepFocus = false;
      await nextTick();
      root.value?.querySelector<HTMLElement>('[data-primary]')?.focus({ preventScroll: true });
    }
  },
);

const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const leave = () => {
  leaving.value = true;
  setTimeout(() => emit('remove', props.job.id), reduced() ? 0 : 200);
};
const run = (fn: () => void) => {
  keepFocus = true;
  fn();
};
const shortName = computed(() => {
  const [stem, ext] = uploadSplitName(s.value.name);
  return (stem.length > 28 ? `${stem.slice(0, 26)}…` : stem) + ext;
});
const pair = computed(() => uploadFormatPair(s.value.sent, s.value.size));
const meta = computed(() => {
  const v = s.value;
  if (v.state === 'uploading') return `${t('data.upload.sentOf', { sent: pair.value.sent, size: pair.value.size })} · ${eta(uploadEta(v.etaSeconds))}`;
  if (v.state === 'queued') return t('data.upload.waitingSize', { size: uploadFormatBytes(v.size) });
  if (v.state === 'paused') return t('data.upload.pausedSent', { sent: pair.value.sent, size: pair.value.size });
  return '';
});
const size = computed(() => uploadFormatBytes(s.value.size));
const cancel = () => {
  props.job.cancel();
  leave();
};
const removeFailed = () => {
  props.job.cancel();
  props.say?.(t('data.upload.sayRemoved', { name: s.value.name }));
  leave();
};
const confirmDelete = () => {
  props.say?.(t('data.upload.sayDeleted', { name: s.value.name }));
  props.job.cancel();
  leave();
};
</script>

<template>
  <div ref="root" :class="clsx(styles.urow, leaving && styles.urowOut, props.className)" role="group" :aria-label="s.name" :data-state="s.state" :style="{ '--ico': `${props.iconSize}px` }">
    <UploadConfirm
      v-if="asking"
      :question="t('data.upload.deleteQ', { name: shortName })"
      :detail="t('data.upload.cantUndo')"
      :ok-label="t('data.upload.delete')"
      :cancel-label="t('data.upload.cancel')"
      @ok="confirmDelete"
      @cancel="asking = false"
    />
    <template v-else>
      <UploadFileIcon :name="s.name" :size="props.iconSize" />
      <div :class="styles.urowBody">
        <UploadFileName :name="s.name" />
        <div :class="styles.urowMeta">
          <span :class="styles.urowMetaText">
            <template v-if="s.state === 'failed'"><Badge appearance="tint" size="xs" intent="error" pill :class="styles.dtErr">{{ t('data.upload.failed') }}</Badge></template>
            <template v-else-if="s.state === 'done'">
              <slot name="doneMeta" :snapshot="s">
                {{ props.doneMeta ? props.doneMeta(s) : size }}<template v-if="!props.doneMeta"> <span :class="styles.sep" /> <Badge appearance="tint" size="xs" intent="success" pill :class="styles.dtOk">{{ t('data.upload.uploaded') }}</Badge></template>
              </slot>
            </template>
            <template v-else>{{ meta }}</template>
          </span>
        </div>
        <UploadLine v-if="line" :pct="s.pct" :state="s.state" :label="t('data.upload.progressOf', { name: s.name })" :live="s.state === 'uploading'" :head="5" streak />
      </div>
      <div :class="styles.urowActs">
        <span v-if="s.state !== 'done' && s.state !== 'failed'" :class="clsx(styles.pct, styles.num)"><RollText look="digits" :class="listRollClass" :value="`${shownPct}%`" /></span>
        <template v-if="s.state === 'uploading' || s.state === 'queued'">
          <UploadIconBtn primary :icon="uploadIcons.pause" :label="t('data.upload.pauseFile', { name: s.name })" :tip="t('data.upload.pause')" @click="run(props.job.pause)" />
          <UploadIconBtn :icon="uploadIcons.close" :label="t('data.upload.cancelFile', { name: s.name })" :tip="t('data.upload.cancel')" @click="cancel" />
        </template>
        <template v-else-if="s.state === 'paused'">
          <UploadIconBtn primary :icon="uploadIcons.play" :label="t('data.upload.resumeFile', { name: s.name })" :tip="t('data.upload.resume')" @click="run(props.job.resume)" />
          <UploadIconBtn :icon="uploadIcons.close" :label="t('data.upload.cancelFile', { name: s.name })" :tip="t('data.upload.cancel')" @click="cancel" />
        </template>
        <template v-else-if="s.state === 'failed'">
          <UploadBtn data-primary="" size="sm" tone="sec" :icon="uploadIcons.refresh" :aria-label="t('data.upload.retryFile', { name: s.name })" @click="run(props.job.retry)">{{ t('data.upload.retry') }}</UploadBtn>
          <UploadIconBtn :icon="uploadIcons.close" :label="t('data.upload.removeFile', { name: s.name })" :tip="t('data.upload.remove')" @click="removeFailed" />
        </template>
        <template v-else-if="s.state === 'done'">
          <UploadIconBtn v-if="props.download" :icon="uploadIcons.download" :label="t('data.upload.downloadFile', { name: s.name })" :tip="t('data.upload.download')" @click="props.say?.(t('data.upload.sayDownloading', { name: s.name })); emit('download', props.job.id)" />
          <UploadIconBtn danger :icon="uploadIcons.trash" :label="t('data.upload.deleteFile', { name: s.name })" :tip="t('data.upload.delete')" @click="asking = true" />
        </template>
      </div>
      <div v-if="s.state === 'failed'" :class="styles.urowWhy">{{ t('data.upload.failedAt', { reason: s.reason, percent: Math.round(s.pct) }) }}</div>
    </template>
  </div>
</template>
