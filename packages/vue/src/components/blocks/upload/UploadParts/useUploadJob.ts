import { onBeforeUnmount, onMounted, shallowRef, watch, type ShallowRef } from 'vue';
import type { UploadJob, UploadJobSnapshot } from '@orvain/utils';

/** The live snapshot of one upload (percent, state, time left); follows the job if it changes. */
export function useUploadJob(getJob: () => UploadJob): Readonly<ShallowRef<UploadJobSnapshot>> {
  const snap = shallowRef<UploadJobSnapshot>(getJob().getSnapshot());
  let off: (() => void) | undefined;
  let mounted = false;
  const bind = () => {
    off?.();
    const job = getJob();
    snap.value = job.getSnapshot();
    off = job.subscribe((_event, s) => {
      snap.value = s;
    });
  };
  onMounted(() => {
    mounted = true;
    bind();
  });
  watch(getJob, () => {
    if (mounted) bind();
  });
  onBeforeUnmount(() => off?.());
  return snap;
}

/** Like `useUploadJob`, for a job that may not exist yet (a photo being sent). */
export function useMaybeUploadJob(getJob: () => UploadJob | null): Readonly<ShallowRef<UploadJobSnapshot | null>> {
  const snap = shallowRef<UploadJobSnapshot | null>(getJob()?.getSnapshot() ?? null);
  let off: (() => void) | undefined;
  const bind = () => {
    off?.();
    off = undefined;
    const job = getJob();
    snap.value = job?.getSnapshot() ?? null;
    if (job) off = job.subscribe((_event, s) => (snap.value = s));
  };
  onMounted(bind);
  watch(getJob, bind);
  onBeforeUnmount(() => off?.());
  return snap;
}
