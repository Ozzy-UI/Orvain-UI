import { useCallback, useEffect, useRef, useState } from 'react';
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
  seeds: readonly UploadSeed[];
  say: (message: string) => void;
  /** Your transport: called with each file added; report progress through the job. Omit for a simulated upload. */
  upload?: ((file: File, job: UploadJob) => void) | undefined;
  onAdded?: ((files: File[]) => void) | undefined;
}

let serial = 0;

/**
 * The files of a block: one job each, announced politely at their milestones.
 * Seeds start the list; `add` puts picked files at the end (or the top). Internal
 * to the upload blocks.
 */
export function useUploadEntries({ seeds, say, upload, onAdded }: UploadEntriesOptions) {
  const t = useMessages(enDataUpload);
  const [entries, setEntries] = useState<UploadEntry[]>(() => seeds.map((s) => ({ id: s.id, seed: s, job: uploadSeedJob(s, !upload), url: s.url ?? null })));
  const unsub = useRef(new Map<string, () => void>());
  const tRef = useRef(t);
  const sayRef = useRef(say);
  useEffect(() => {
    tRef.current = t;
    sayRef.current = say;
  });

  useEffect(() => {
    const live = unsub.current;
    entries.forEach((e) => {
      if (!live.has(e.id)) live.set(e.id, uploadAnnounce(e.job, (m) => sayRef.current(m), (k, v) => tRef.current(k, v)));
    });
    live.forEach((off, id) => {
      if (!entries.some((e) => e.id === id)) {
        off();
        live.delete(id);
      }
    });
  }, [entries]);
  useEffect(() => {
    const live = unsub.current;
    return () => {
      live.forEach((off) => off());
      live.clear();
    };
  }, []);

  const add = useCallback(
    (files: UploadIntakeFile[], extra: Partial<UploadSeed> = {}, top = false) => {
      const made = files.map((f) => {
        const seed: UploadSeed = { id: `up-${++serial}`, name: f.name, size: f.size, url: f.url, ...extra };
        const job = uploadSeedJob(seed, !upload);
        if (upload) upload(f.file, job);
        return { id: seed.id, seed, job, url: f.url } satisfies UploadEntry;
      });
      setEntries((cur) => (top ? [...made, ...cur] : [...cur, ...made]));
      onAdded?.(files.map((f) => f.file));
      return made;
    },
    [upload, onAdded],
  );
  const remove = useCallback((id: string) => setEntries((cur) => cur.filter((e) => e.id !== id)), []);
  const clear = useCallback(() => {
    setEntries((cur) => {
      cur.forEach((e) => e.job.cancel());
      return [];
    });
  }, []);
  return { entries, add, remove, clear, setEntries };
}

/** Re-renders when any of the jobs changes state (and, with `ticks`, on every step of progress). */
export function useJobsVersion(jobs: readonly UploadJob[], ticks = false): number {
  const [v, setV] = useState(0);
  useEffect(() => {
    const offs = jobs.map((j) =>
      j.subscribe((ev) => {
        if (ev === 'init') return;
        if (ev === 'tick' && !ticks) return;
        setV((n) => n + 1);
      }),
    );
    return () => offs.forEach((o) => o());
    // `jobs` is rebuilt every render; its ids tell when the set changed
  }, [jobs.map((j) => j.id).join('|'), ticks]);
  return v;
}
