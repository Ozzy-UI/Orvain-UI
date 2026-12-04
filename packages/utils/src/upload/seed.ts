import { createUploadJob, type UploadJob, type UploadState } from './job';

export type UploadDay = 'today' | 'week' | 'earlier';

/** A file the block starts with (already uploaded, still sending, or failed), or the facts about one just added. */
export interface UploadSeed {
  id: string;
  name: string;
  size: number;
  state?: UploadState;
  /** Bytes already sent. */
  sent?: number;
  /** Fraction (0 to 1) at which the simulated transfer drops once. */
  failAt?: number;
  why?: string;
  speed?: number;
  /** Preview of an image. */
  url?: string | null;
  /** Who uploaded it ("Maya Chen", "You"). */
  by?: string;
  /** When ("2 days ago"). */
  when?: string;
  /** Which day group it sits in. */
  day?: UploadDay;
}

export function uploadSeedJob(seed: UploadSeed, simulate = true): UploadJob {
  return createUploadJob({
    id: seed.id,
    name: seed.name,
    size: seed.size,
    ...(seed.state ? { state: seed.state } : {}),
    ...(seed.sent != null ? { sent: seed.sent } : {}),
    ...(seed.failAt != null ? { failAt: seed.failAt } : {}),
    ...(seed.why ? { why: seed.why } : {}),
    ...(seed.speed ? { speed: seed.speed } : {}),
    url: seed.url ?? null,
    simulate,
  });
}
