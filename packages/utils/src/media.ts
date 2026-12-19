import { prefersReducedMotion } from './motion';
// Shared maths of the media parts and blocks (video player, audio player,
// voice note, gallery and lightbox). Pure functions: React and Vue call the
// same code, so both draw the same chapters, bars and rows.

/** A chapter of a film or an episode: where it starts (seconds) and its name. */
export interface MediaChapter {
  key: string;
  /** Start, in seconds from the beginning. */
  start: number;
  label: string;
}

/** `75.4` → `1:15`; hours when the time needs them (`1:02:05`). Never negative. */
export function formatMediaTime(seconds: number): string {
  const s = Math.max(0, Math.floor((Number.isFinite(seconds) ? seconds : 0) + 1e-6));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = String(s % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`;
}

/** The index of the chapter playing at `time` (0 when there are none). */
export function mediaChapterAt(chapters: readonly MediaChapter[], time: number): number {
  let at = 0;
  chapters.forEach((c, i) => {
    if (time >= c.start) at = i;
  });
  return at;
}

/** Each chapter's start and end, clamped to the duration; one span for the whole when there are none. */
export function mediaChapterSpans(chapters: readonly MediaChapter[], duration: number): { start: number; end: number }[] {
  const d = Math.max(0, duration);
  if (!chapters.length) return [{ start: 0, end: d }];
  return chapters.map((c, i) => ({ start: Math.min(c.start, d), end: Math.min(chapters[i + 1]?.start ?? d, d) }));
}

/** How far through a span `time` is, 0 to 1. */
export function mediaSpanProgress(span: { start: number; end: number }, time: number): number {
  const len = span.end - span.start;
  if (len <= 0) return time >= span.end ? 1 : 0;
  return Math.min(1, Math.max(0, (time - span.start) / len));
}

/** A timed line: a caption, or a transcript line. */
export interface MediaCue {
  /** Start, in seconds. */
  start: number;
  /** End, in seconds. Default: the next cue's start (transcripts) or open-ended. */
  end?: number;
}

/** The cue showing at `time`, or -1. A cue without `end` lasts until the next one starts. */
export function mediaCueAt(cues: readonly MediaCue[], time: number): number {
  for (let i = cues.length - 1; i >= 0; i--) {
    const c = cues[i]!;
    if (time >= c.start) return c.end === undefined || time < c.end ? i : -1;
  }
  return -1;
}

/** A frame sheet: one image holding `cols × rows` frames, one every `every` seconds. */
export interface MediaFrameSheet {
  src: string;
  cols: number;
  rows: number;
  /** Seconds between two frames. */
  every: number;
}

/** CSS that shows the frame at `time` of a sheet in a box of any size. */
export function mediaFrameStyle(sheet: MediaFrameSheet, time: number): Record<string, string> {
  const n = Math.max(1, sheet.cols * sheet.rows);
  const i = Math.min(n - 1, Math.max(0, Math.floor(time / Math.max(0.001, sheet.every))));
  const col = i % sheet.cols;
  const row = Math.floor(i / sheet.cols);
  const pos = (k: number, of: number) => (of > 1 ? (k / (of - 1)) * 100 : 0);
  return {
    backgroundImage: `url("${sheet.src}")`,
    backgroundSize: `${sheet.cols * 100}% ${sheet.rows * 100}%`,
    backgroundPosition: `${pos(col, sheet.cols)}% ${pos(row, sheet.rows)}%`,
  };
}

/**
 * Bars for a waveform from loudness peaks (0 to 1, evenly spread over the
 * duration): `perSecond` bars a second, or `count` bars in all. Heights keep a
 * floor so silence still reads as a line, and a little texture so a flat
 * stretch does not read as a block.
 */
export function mediaWaveBars(peaks: readonly number[], duration: number, opts: { perSecond?: number; count?: number; floor?: number } = {}): { t: number; h: number }[] {
  const d = Math.max(0, duration);
  const count = Math.max(0, Math.floor(opts.count ?? d * (opts.perSecond ?? 4)));
  const floor = opts.floor ?? 0.1;
  if (!count) return [];
  const peak = (t: number) => {
    if (!peaks.length) return 0.5;
    const i = Math.min(peaks.length - 1, Math.max(0, Math.floor((t / (d || 1)) * peaks.length)));
    return Math.min(1, Math.max(0, peaks[i]!));
  };
  return Array.from({ length: count }, (_, j) => {
    const t = ((j + 0.5) / count) * d;
    const grain = 0.72 + 0.28 * Math.abs(Math.sin(j * 1.37) * Math.cos(j * 0.53));
    return { t, h: floor + (1 - floor) * Math.pow(peak(t), 0.85) * grain };
  });
}

/**
 * Justified rows that always fill: splits items of the given aspect ratios
 * (width / height) into rows near `rowHeight` tall, balancing the rows so
 * none is left short (linear partition). Returns each row's `[start, end)`.
 */
export function mediaJustifyRows(ratios: readonly number[], width: number, rowHeight: number): [number, number][] {
  const n = ratios.length;
  if (!n || width <= 0) return n ? [[0, n]] : [];
  const total = ratios.reduce((a, b) => a + b, 0);
  const k = Math.min(n, Math.max(1, Math.round((total * rowHeight) / width)));
  const goal = total / k;
  const pre = [0];
  ratios.forEach((r) => pre.push(pre[pre.length - 1]! + r));
  const best: number[][] = Array.from({ length: k + 1 }, () => Array<number>(n + 1).fill(Infinity));
  const cut: number[][] = Array.from({ length: k + 1 }, () => Array<number>(n + 1).fill(0));
  best[0]![0] = 0;
  for (let r = 1; r <= k; r++)
    for (let j = 1; j <= n; j++)
      for (let i = r - 1; i < j; i++) {
        const v = best[r - 1]![i]! + Math.pow(pre[j]! - pre[i]! - goal, 2);
        if (v < best[r]![j]!) {
          best[r]![j] = v;
          cut[r]![j] = i;
        }
      }
  const rows: [number, number][] = [];
  let j = n;
  for (let r = k; r >= 1; r--) {
    const i = cut[r]![j]!;
    rows.unshift([i, j]);
    j = i;
  }
  return rows;
}

/** A row's height so its items fill `width` exactly, capped at `max`. */
export function mediaRowHeight(ratios: readonly number[], width: number, gap: number, max: number): number {
  const sum = ratios.reduce((a, b) => a + b, 0);
  if (!sum) return max;
  return Math.min(max, Math.max(0, (width - gap * Math.max(0, ratios.length - 1)) / sum));
}

/** The box that fits a `ratio` into `w × h` without cropping. */
export function mediaFit(ratio: number, w: number, h: number): { width: number; height: number } {
  const r = ratio > 0 ? ratio : 1;
  let width = Math.max(0, w);
  let height = width / r;
  if (height > h) {
    height = Math.max(0, h);
    width = height * r;
  }
  return { width, height };
}

/** The playback rates a speed control steps through: the one list every media part and block shares. */
export const MEDIA_RATES = [0.5, 1, 1.25, 1.5, 2] as const;

/**
 * The container widths (px) where the media parts and blocks change layout:
 * `sm` a narrow player or card, `md` a wide one. CSS writes the same numbers
 * inside `@container`, each tagged with a media-bp-sm or media-bp-md comment.
 */
export const MEDIA_BP = { sm: 440, md: 560 } as const;

/** `1.5` → `1.5×`. */
export function formatMediaRate(rate: number): string {
  return `${rate}×`;
}

/** The viewer asked for less motion: media lands on its end state at once. */
export function mediaReducedMotion(): boolean {
  return prefersReducedMotion();
}
