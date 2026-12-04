import { useCallback, useSyncExternalStore } from 'react';
import type { UploadJob, UploadJobSnapshot } from '@orvain/utils';

/** The live snapshot of one upload (percent, state, time left). Re-renders on every change. */
export function useUploadJob(job: UploadJob): UploadJobSnapshot {
  const subscribe = useCallback((onChange: () => void) => job.subscribe(() => onChange()), [job]);
  return useSyncExternalStore(subscribe, job.getSnapshot, job.getSnapshot);
}

const noop = () => () => {};
const none = () => null;

/** Like `useUploadJob`, for a job that may not exist yet (a photo being sent). */
export function useMaybeUploadJob(job: UploadJob | null): UploadJobSnapshot | null {
  const subscribe = useCallback((onChange: () => void) => (job ? job.subscribe(() => onChange()) : noop()), [job]);
  return useSyncExternalStore(subscribe, job ? job.getSnapshot : none, none);
}
