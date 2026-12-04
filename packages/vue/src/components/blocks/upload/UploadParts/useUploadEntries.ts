import { onBeforeUnmount, ref, shallowRef, watch, type Ref } from 'vue';
import { enDataUpload, uploadAnnounce, uploadSeedJob, type UploadJob, type UploadSeed } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import type { UploadIntakeFile } from './useFileIntake';

export interface UploadEntry {
  id: string;
  job: UploadJob;
  seed: UploadSeed;
  /** Object URL or image of the file. */
  url: string | null;
}

export interface UploadEntriesOptions {
  seeds: () => readonly UploadSeed[];
  say: (message: string) => void;
  /** Your transport: called with each file added; report progress through the job. Omit for a simulated upload. */
  upload?: () => ((file: File, job: UploadJob) => void) | undefined;
  onAdded?: (files: File[]) => void;
}

let serial = 0;

/**
 * The files of a block: one job each, announced politely at their milestones.
 * Seeds start the list; `add` puts picked files at the end (or the top). Internal
 * to the upload blocks.
 */
export function useUploadEntries({ seeds, say, upload, onAdded }: UploadEntriesOptions) {
  const t = useMessages(enDataUpload);
  const entries = shallowRef<UploadEntry[]>(seeds().map((s) => ({ id: s.id, seed: s, job: uploadSeedJob(s, !upload?.()), url: s.url ?? null })));
  const unsub = new Map<string, () => void>();

  watch(
    entries,
    (list) => {
      list.forEach((e) => {
        if (!unsub.has(e.id)) unsub.set(e.id, uploadAnnounce(e.job, (m) => say(m), (k, v) => t(k, v)));
      });
      unsub.forEach((off, id) => {
        if (!list.some((e) => e.id === id)) {
          off();
          unsub.delete(id);
        }
      });
    },
    { immediate: true },
  );
  onBeforeUnmount(() => {
    unsub.forEach((off) => off());
    unsub.clear();
  });

  const add = (files: UploadIntakeFile[], extra: Partial<UploadSeed> = {}, top = false): UploadEntry[] => {
    const transport = upload?.();
    const made = files.map((f) => {
      const seed: UploadSeed = { id: `up-${++serial}`, name: f.name, size: f.size, url: f.url, ...extra };
      const job = uploadSeedJob(seed, !transport);
      if (transport) transport(f.file, job);
      return { id: seed.id, seed, job, url: f.url } satisfies UploadEntry;
    });
    entries.value = top ? [...made, ...entries.value] : [...entries.value, ...made];
    onAdded?.(files.map((f) => f.file));
    return made;
  };
  const remove = (id: string) => {
    entries.value = entries.value.filter((e) => e.id !== id);
  };
  const clear = () => {
    entries.value.forEach((e) => e.job.cancel());
    entries.value = [];
  };
  return { entries, add, remove, clear };
}

/** A counter that moves when any of the jobs changes state (and, with `ticks`, on every step of progress): read it in a computed or the template to follow the jobs. */
export function useJobsVersion(getJobs: () => readonly UploadJob[], ticks = false): Ref<number> {
  const v = ref(0);
  let offs: (() => void)[] = [];
  const bind = (jobs: readonly UploadJob[]) => {
    offs.forEach((o) => o());
    offs = jobs.map((j) =>
      j.subscribe((ev) => {
        if (ev === 'init') return;
        if (ev === 'tick' && !ticks) return;
        v.value++;
      }),
    );
  };
  watch(() => getJobs().map((j) => j.id).join('|'), () => bind(getJobs()), { immediate: true });
  onBeforeUnmount(() => offs.forEach((o) => o()));
  return v;
}
