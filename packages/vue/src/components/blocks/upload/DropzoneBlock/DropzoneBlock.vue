<script lang="ts">
import type { UploadJob, UploadSeed } from '@orvain/utils';

export interface DropzoneBlockProps {
  /** Files the card starts with: a done one, one still sending, one that will fail. */
  files?: readonly UploadSeed[];
  title?: string;
  description?: string;
  /** Limits stated as chips before anything is chosen. */
  limits?: readonly string[];
  /** Accepted extensions, no dot. */
  accept?: readonly string[];
  /** Largest single file, bytes (25 MB). */
  maxBytes?: number;
  /** The allowance shown in the quota line ("2 GB"). */
  quotaOf?: string;
  saveLabel?: string;
  /** Your transport: each file added is handed over; report progress through the job. Omit for a simulated upload. */
  upload?: (file: File, job: UploadJob) => void;
}
</script>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { clsx } from 'clsx';
import { enDataUpload, UPLOAD_MB, uploadFormatBytes, type UploadRejected } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import ListTip from '../../lists/ListParts/ListTip.vue';
import UploadBtn from '../UploadParts/UploadBtn.vue';
import UploadConfirm from '../UploadParts/UploadConfirm.vue';
import UploadReject from '../UploadParts/UploadReject.vue';
import UploadRow from '../UploadParts/UploadRow.vue';
import { LiveRegion } from '../../../LiveRegion';
import UploadZone from '../UploadParts/UploadZone.vue';
import { DROPZONE_ACCEPT } from '../UploadParts/constants';
import { useFileIntake } from '../UploadParts/useFileIntake';
import { useJobsVersion, useUploadEntries } from '../UploadParts/useUploadEntries';
import { useUploadSay } from '../UploadParts/useUploadSay';
import parts from '@orvain/styles/components/blocks/upload/UploadParts/UploadParts.module.css';
import Divider from '../../../Divider/Divider.vue';
const SAVED_MS = 1600;

/**
 * Attach files to a form: a dashed zone that states its limits before the
 * drop and lights on drag, one list of rows (each with its own progress,
 * pause, cancel and a failure that retries from where it stopped), and a
 * footer that keeps Save disabled until every file is in. Clear and delete ask
 * in place. Progress is announced politely.
 */
const props = withDefaults(defineProps<DropzoneBlockProps>(), {
  files: () => [],
  title: undefined,
  description: undefined,
  limits: undefined,
  accept: () => DROPZONE_ACCEPT,
  maxBytes: 25 * UPLOAD_MB,
  quotaOf: '2 GB',
  saveLabel: undefined,
  upload: undefined,
});
const emit = defineEmits<{
  /** Files were picked or dropped (after the limits check). */
  filesAdded: [files: File[]];
  remove: [id: string];
  clear: [];
  /** Save was pressed with every file in. */
  save: [files: readonly UploadSeed[]];
}>();

const t = useMessages(enDataUpload);
const { say, text } = useUploadSay();
const { entries, add, remove, clear } = useUploadEntries({ seeds: () => props.files, say, upload: () => props.upload, onAdded: (f) => emit('filesAdded', f) });
const version = useJobsVersion(() => entries.value.map((e) => e.job));
const refused = ref<UploadRejected[] | null>(null);
const asking = ref(false);
const saved = ref(false);
const intake = useFileIntake({
  rules: () => ({ accept: props.accept, maxBytes: props.maxBytes }),
  onFiles: (f) => {
    refused.value = null;
    add(f);
    say(f.length === 1 ? t('data.upload.fileAdded') : t('data.upload.filesAdded', { count: f.length }));
  },
  onRefused: (r) => (refused.value = r),
});

const snaps = computed(() => {
  void version.value;
  return entries.value.map((e) => e.job.getSnapshot()).filter((s) => s.state !== 'canceled');
});
const bytes = computed(() => snaps.value.reduce((a, s) => a + s.size, 0));
const busy = computed(() => snaps.value.filter((s) => s.state !== 'done').length);
const count = computed(() => (snaps.value.length === 1 ? t('data.upload.fileOne') : t('data.upload.fileMany', { count: snaps.value.length })));
const limitChips = computed(() => props.limits ?? [t('data.upload.limitTypes'), t('data.upload.limitSize', { max: uploadFormatBytes(props.maxBytes) })]);
const doSave = () => {
  saved.value = true;
  say(t('data.upload.saved'));
  emit('save', entries.value.map((e) => e.seed));
  setTimeout(() => (saved.value = false), SAVED_MS);
};
const onRemove = (id: string) => {
  remove(id);
  emit('remove', id);
};
</script>

<template>
  <div :class="parts.root">
    <div :class="parts.card">
      <div :class="parts.cpad">
        <div :class="parts.chd">
          <div :class="parts.chdText">
            <h4 :class="parts.h">{{ props.title ?? t('data.upload.attachFiles') }}</h4>
            <p :class="parts.sub">{{ props.description ?? t('data.upload.attachHelp') }}</p>
          </div>
        </div>
        <UploadZone
          :label="t('data.upload.dropHere')"
          :link="t('data.upload.browse')"
          :over-label="intake.count.value > 1 ? t('data.upload.dropManyToUpload', { count: intake.count.value }) : t('data.upload.dropToUpload')"
          :limits="limitChips"
          :over="intake.over.value"
          :handlers="intake.on"
          :accept="props.accept"
          :multiple="true"
          @files="intake.take"
        />
        <UploadReject v-if="refused" :refused="refused" @dismiss="refused = null" />
        <div :class="parts.rows" role="list" :aria-label="props.title ?? t('data.upload.attachFiles')">
          <div v-for="e in entries" :key="e.id" role="listitem">
            <UploadRow :job="e.job" :say="say" @remove="onRemove" />
          </div>
        </div>
      </div>
      <Divider :class="parts.hr" :decorative="false" />
      <div v-if="asking" :class="parts.foot">
        <UploadConfirm
          :question="t('data.upload.removeAllQ', { count: snaps.length })"
          :detail="t('data.upload.removeAllDetail')"
          :ok-label="t('data.upload.removeAll')"
          :cancel-label="t('data.upload.cancel')"
          @ok="
            () => {
              clear();
              asking = false;
              say(t('data.upload.allRemoved'));
              emit('clear');
            }
          "
          @cancel="asking = false"
        />
      </div>
      <div v-else :class="parts.foot">
        <span :class="clsx(parts.meta)" aria-live="polite">
          <b>{{ count }}</b> · {{ t('data.upload.sizeOf', { size: uploadFormatBytes(bytes), of: props.quotaOf }) }}
        </span>
        <span :class="parts.footSp" />
        <UploadBtn tone="ghost" :disabled="!snaps.length" @click="asking = true">{{ t('data.upload.clear') }}</UploadBtn>
        <ListTip v-if="busy" :label="busy === 1 ? t('data.upload.waitingOne') : t('data.upload.waitingMany', { count: busy })">
          <UploadBtn tone="ink" disabled @click="doSave">{{ saved ? t('data.upload.savedShort') : (props.saveLabel ?? t('data.upload.saveAttachments')) }}</UploadBtn>
        </ListTip>
        <UploadBtn v-else tone="ink" :disabled="!snaps.length" @click="doSave">{{ saved ? t('data.upload.savedShort') : (props.saveLabel ?? t('data.upload.saveAttachments')) }}</UploadBtn>
      </div>
    </div>
    <LiveRegion :message="text" aria-atomic="true" />
  </div>
</template>
