import type { FeedChatFile } from './messages';
import type { FeedReaction } from './index';

/* ── Thread blocks: framework-free helpers ──────────────────────────────────
   The diff of a pull request (line model, highlighter tokens, stats), the
   checks run, the playhead clock and the reply bookkeeping the thread, pull
   request and entries blocks share. No markup is built here: the views draw
   everything from these values. */

/** One reply of a thread. `at` pins it to a moment (seconds) or a page of a file. */
export interface ThreadReply {
  id: string;
  /** A person id, or `me`. */
  who: string;
  time: string;
  abs?: string | undefined;
  text: string;
  /** The key of the file it is about (by file, moments). */
  file?: string | undefined;
  at?: number | undefined;
  isNew?: boolean | undefined;
  /** Not sent yet: `sending` (a beat after Send) or `failed` (Not sent · Retry). */
  status?: 'sending' | 'failed' | undefined;
}

/** "Show 5 of 11 earlier replies": how many the next press brings in. */
export function earlierStep(left: number, step = 5): number {
  return Math.min(step, Math.max(0, left));
}

/** "0:12" for 12 seconds. */
export function clockText(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** "10:42" from a date. */
export function nowClock(d: Date = new Date()): string {
  return `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;
}

/* ── the diff ──────────────────────────────────────────────────────────── */

export type DiffKind = 'hunk' | 'ctx' | 'add' | 'del';
export interface DiffLine {
  kind: DiffKind;
  /** The line number in the new file; none for a hunk header or a removed line. */
  no?: number | undefined;
  text: string;
}

export function diffStats(lines: readonly DiffLine[]): { added: number; removed: number } {
  return { added: lines.filter((l) => l.kind === 'add').length, removed: lines.filter((l) => l.kind === 'del').length };
}

/** The line number of each removed or unchanged line in the old file (from the hunk header, then line by line); none for an added line or a hunk. */
export function diffOldLines(lines: readonly DiffLine[]): (number | undefined)[] {
  let n = 0;
  return lines.map((l) => {
    if (l.kind === 'hunk') {
      n = Number(/^@@ -(\d+)/.exec(l.text)?.[1] ?? 1);
      return undefined;
    }
    if (l.kind === 'add') return undefined;
    return n++;
  });
}

/** The text a Copy puts on the clipboard: the new file's lines. */
export function diffCopyText(lines: readonly DiffLine[]): string {
  return lines.filter((l) => l.kind === 'ctx' || l.kind === 'add').map((l) => l.text).join('\n');
}

/* ── the checks of a pull request ──────────────────────────────────────── */

export type CheckState = 'queued' | 'running' | 'passed';

/**
 * Plays a checks run: each check runs for its duration and then passes. `step(i, state)`
 * is called as one starts (running) and as it ends (passed). Returns a cancel.
 */
export function runChecks(durations: readonly number[], step: (index: number, state: CheckState) => void): () => void {
  const timers: ReturnType<typeof setTimeout>[] = [];
  let at = 0;
  durations.forEach((d, i) => {
    timers.push(setTimeout(() => step(i, 'running'), at));
    at += d;
    timers.push(setTimeout(() => step(i, 'passed'), at));
  });
  return () => timers.forEach(clearTimeout);
}

/** Arrow keys over a list of lines: the next index, clamped. */
export function stepLine(index: number, count: number, key: string): number | null {
  if (key === 'ArrowDown') return Math.min(count - 1, index + 1);
  if (key === 'ArrowUp') return Math.max(0, index - 1);
  if (key === 'Home') return 0;
  if (key === 'End') return count - 1;
  return null;
}

/** The index of the item a moment (seconds) lands on, within a tolerance, or -1. */
export function momentIndex(marks: readonly number[], t: number, tolerance = 1.2): number {
  return marks.findIndex((m) => Math.abs(m - t) < tolerance);
}

/* ── the thread feed ───────────────────────────────────────────────────── */

export interface ThreadFeedMessage {
  id: string;
  text?: string | undefined;
  files?: readonly FeedChatFile[] | undefined;
  reactions?: readonly FeedReaction[] | undefined;
}

/** One row of a thread feed: a day label, an event (a branch was created) or a group of messages. */
export type ThreadFeedItem =
  | { type: 'day'; label: string }
  | { type: 'event'; id: string; who: string; text: string; code?: string | undefined; time: string; abs?: string | undefined; earlier?: boolean | undefined }
  | { type: 'group'; id: string; who: string; time: string; abs?: string | undefined; messages: ThreadFeedMessage[]; /** This message opens the thread of the replies. */ thread?: boolean | undefined; unread?: boolean | undefined; earlier?: boolean | undefined };
