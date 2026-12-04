<script lang="ts">
import type { UploadJob, UploadSeed } from '@orvain/utils';

export interface UploadFieldBlockProps {
  /** Photos the field starts with (`url` is the picture; one can still be sending). */
  photos?: readonly UploadSeed[];
  label?: string;
  hint?: string;
  /** Marks the label with a required star. */
  required?: boolean;
  /** The line under the previews ("Photos stay private until you publish."). */
  note?: string;
  /** Accepted extensions, no dot. */
  accept?: readonly string[];
  /** Largest single photo, bytes (25 MB). */
  maxBytes?: number;
  /** Your transport: each file added is handed over; report progress through the job. Omit for a simulated upload. */
  upload?: (file: File, job: UploadJob) => void;
}
</script>

<script setup lang="ts">
import { nextTick, ref, useId } from 'vue';
import { clsx } from 'clsx';
import { enDataUpload, UPLOAD_MB, uploadFormatBytes, type UploadRejected } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { AVATAR_ACCEPT } from '../UploadParts/constants';
import UploadFileInput from '../UploadParts/UploadFileInput.vue';
import UploadReject from '../UploadParts/UploadReject.vue';
import { LiveRegion } from '../../../LiveRegion';
import UploadZone from '../UploadParts/UploadZone.vue';
import { uploadIcons } from '../UploadParts/icons';
import { useFileIntake, type UploadIntakeFile } from '../UploadParts/useFileIntake';
import { useJobsVersion, useUploadEntries, type UploadEntry } from '../UploadParts/useUploadEntries';
import { useUploadSay } from '../UploadParts/useUploadSay';
import FieldHead from './FieldHead.vue';
import PhotoPreview from './PhotoPreview.vue';
import parts from '@orvain/styles/components/blocks/upload/UploadParts/UploadParts.module.css';
import Link from '../../../Link/Link.vue';
import styles from '@orvain/styles/components/blocks/upload/UploadFieldBlock/UploadFieldBlock.module.css';

/**
 * Label, zone, previews, hint, in that order: a required label with one hint
 * line, a drop zone that states its limits, previews of the pictures you
 * picked (3:2) with a ring and percent while they send, replace and remove on
 * hover or focus, and a live count. Remove leaves an Undo in the hint line.
 */
const props = withDefaults(defineProps<UploadFieldBlockProps>(), {
  photos: () => [],
  label: undefined,
  hint: undefined,
  required: true,
  note: undefined,
  accept: () => AVATAR_ACCEPT,
  maxBytes: 25 * UPLOAD_MB,
  upload: undefined,
});
const emit = defineEmits<{
  filesAdded: [files: File[]];
  remove: [id: string];
}>();

const t = useMessages(enDataUpload);
const id = useId();
const { say, text } = useUploadSay();
const { entries, add } = useUploadEntries({ seeds: () => props.photos, say, upload: () => props.upload, onAdded: (f) => emit('filesAdded', f) });
void useJobsVersion(() => entries.value.map((e) => e.job));
const refused = ref<UploadRejected[] | null>(null);
const removed = ref<{ entry: UploadEntry; index: number } | null>(null);
const undoBtn = ref<{ $el: HTMLElement } | null>(null);
const replacer = ref<{ open: () => void } | null>(null);
let replacing: string | null = null;

const intake = useFileIntake({
  rules: () => ({ accept: props.accept, maxBytes: props.maxBytes }),
  onFiles: (f) => {
    refused.value = null;
    add(f);
    say(f.length === 1 ? t('data.upload.photoAdded') : t('data.upload.photosAdded', { count: f.length }));
  },
  onRefused: (r) => (refused.value = r),
});
const swap = useFileIntake({
  input: () => replacer.value,
  rules: () => ({ accept: props.accept, maxBytes: props.maxBytes }),
  onFiles: (f: UploadIntakeFile[]) => {
    const target = replacing;
    replacing = null;
    const first = f[0];
    if (!target || !first) return;
    refused.value = null;
    entries.value.find((e) => e.id === target)?.job.cancel();
    const made = add([first]);
    const m = made[0];
    if (!m) return;
    const without = entries.value.filter((e) => e.id !== m.id && e.id !== target);
    const at = entries.value.findIndex((e) => e.id === target);
    without.splice(Math.max(0, at), 0, m);
    entries.value = without;
    say(t('data.upload.replacedWith', { name: first.name }));
  },
  onRefused: (r) => (refused.value = r),
});

const remove = (entry: UploadEntry) => {
  const index = entries.value.findIndex((e) => e.id === entry.id);
  entries.value = entries.value.filter((e) => e.id !== entry.id);
  removed.value = { entry, index };
  say(t('data.upload.sayRemoved', { name: entry.seed.name }));
  emit('remove', entry.id);
  void nextTick(() => undoBtn.value?.$el.focus());
};
const undo = () => {
  if (!removed.value) return;
  const { entry, index } = removed.value;
  const next = [...entries.value];
  next.splice(Math.min(index, next.length), 0, entry);
  entries.value = next;
  removed.value = null;
};
const shortName = (n: string) => (n.length > 26 ? `${n.slice(0, 24)}…` : n);
</script>

<template>
  <div :class="parts.root">
    <div :class="parts.card">
      <div :class="parts.cpad">
        <FieldHead :id="id" :label="props.label ?? t('data.upload.listingPhotos')" :hint="props.hint ?? t('data.upload.photosHint')" :required="props.required" />
        <UploadFileInput ref="replacer" :accept="props.accept" :multiple="false" @pick="swap.take" />
        <UploadZone
          :label="t('data.upload.dropPhotosHere')"
          :link="t('data.upload.browse')"
          :over-label="intake.count.value > 1 ? t('data.upload.dropManyPhotos', { count: intake.count.value }) : t('data.upload.dropToAdd')"
          :limits="[t('data.upload.photoTypes'), t('data.upload.limitSize', { max: uploadFormatBytes(props.maxBytes) })]"
          :icon="uploadIcons.image"
          :over="intake.over.value"
          :handlers="intake.on"
          :described-by="`${id}-fh`"
          :accept="props.accept"
          :multiple="true"
          @files="intake.take"
        />
        <UploadReject v-if="refused" :refused="refused" @dismiss="refused = null" />
        <div :class="styles.pgrid" role="list" :aria-label="t('data.upload.attachedPhotos')">
          <PhotoPreview
            v-for="e in entries"
            :key="e.id"
            :entry="e"
            @replace="
              () => {
                replacing = e.id;
                swap.open();
              }
            "
            @remove="remove(e)"
          />
        </div>
        <div :class="styles.fhint">
          <span :class="clsx(parts.meta, styles.msg)">
            <template v-if="removed">
              {{ t('data.upload.removedNote', { name: shortName(removed.entry.seed.name) }) }}
              <Link ref="undoBtn" @click="undo">{{ t('data.upload.undo') }}</Link>
            </template>
            <template v-else>{{ props.note ?? t('data.upload.photosPrivate') }}</template>
          </span>
          <span :class="clsx(parts.meta, styles.cnt)" aria-live="polite">{{ t('data.upload.attachedCount', { count: entries.length }) }}</span>
        </div>
      </div>
    </div>
    <LiveRegion :message="text" aria-atomic="true" />
  </div>
</template>
