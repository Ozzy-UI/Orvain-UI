/**
 * Pure helpers of the file-upload blocks: sizes, time left, file names and the
 * up-front limits check. No DOM, no markup.
 */

export const UPLOAD_MB = 1024 * 1024;

/** "384 KB", "2.4 MB", "1.5 GB". */
export function uploadFormatBytes(bytes: number): string {
  if (bytes < UPLOAD_MB) return `${Math.max(1, Math.round(bytes / 1024)).toLocaleString('en-US')} KB`;
  if (bytes < 1024 * UPLOAD_MB) {
    const m = bytes / UPLOAD_MB;
    return `${m.toLocaleString('en-US', { minimumFractionDigits: m >= 10 && Math.abs(m - Math.round(m)) < 0.05 ? 0 : 1, maximumFractionDigits: 1 })} MB`;
  }
  return `${(bytes / 1024 / UPLOAD_MB).toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} GB`;
}

/** "4.6 of 12.8 MB" (the unit once when both sides share it). */
export function uploadFormatPair(sent: number, size: number): { sent: string; size: string } {
  const a = uploadFormatBytes(sent);
  const b = uploadFormatBytes(size);
  const ua = a.split(' ')[1];
  const ub = b.split(' ')[1];
  return { sent: ua === ub ? (a.split(' ')[0] as string) : a, size: b };
}

/** What is left, as parts the block turns into words (so the words can be translated). */
export type UploadEta = { kind: 'none' } | { kind: 'almost' } | { kind: 'seconds'; seconds: number } | { kind: 'minutes'; minutes: number; seconds: number };

export function uploadEta(seconds: number): UploadEta {
  if (!Number.isFinite(seconds)) return { kind: 'none' };
  if (seconds < 1.5) return { kind: 'almost' };
  if (seconds < 60) return { kind: 'seconds', seconds: Math.ceil(seconds) };
  return { kind: 'minutes', minutes: Math.floor(seconds / 60), seconds: Math.round(seconds % 60) };
}

/** A file name split at its last dot: the stem truncates, the extension always shows. */
export function uploadSplitName(name: string): [stem: string, ext: string] {
  const i = name.lastIndexOf('.');
  return i > 0 ? [name.slice(0, i), name.slice(i)] : [name, ''];
}

export function uploadExt(name: string): string {
  return (uploadSplitName(name)[1] || '').slice(1).toLowerCase();
}

const IMAGE_EXT = ['png', 'jpg', 'jpeg', 'webp', 'gif', 'heic'];
export function uploadIsImage(name: string): boolean {
  return IMAGE_EXT.includes(uploadExt(name));
}

/** "Maya Chen" -> "MC"; "You" -> "Y". */
export function uploadInitials(name: string): string {
  return name === 'You' ? 'Y' : name.split(/[\s-]+/).map((s) => s[0] ?? '').slice(0, 2).join('').toUpperCase();
}

/* ── the limits, checked before anything is sent ─────────────────────────── */

export interface UploadRules {
  /** Accepted extensions without the dot ("pdf", "png"). */
  accept: readonly string[];
  /** Largest single file, in bytes. */
  maxBytes: number;
  /** Room left in the whole request, in bytes (omit for no total). */
  room?: number | undefined;
  /** Only the first file counts when false. */
  multiple?: boolean | undefined;
}

export type UploadRefusal =
  | { kind: 'type'; ext: string }
  | { kind: 'size'; size: number; max: number }
  | { kind: 'room'; left: number }
  /** The field already holds the most files it takes. */
  | { kind: 'count'; max: number; slots?: boolean };

export interface UploadRejected {
  name: string;
  reason: UploadRefusal;
}

export interface UploadScreened<T> {
  ok: T[];
  bad: UploadRejected[];
}

/** Splits dropped or picked files into the ones that fit the rules and the ones refused, each with its reason. */
export function uploadScreen<T extends { name: string; size: number }>(files: readonly T[], rules: UploadRules): UploadScreened<T> {
  const list = rules.multiple === false ? files.slice(0, 1) : files;
  const ok: T[] = [];
  const bad: UploadRejected[] = [];
  let room = rules.room ?? Infinity;
  for (const f of list) {
    const ext = uploadExt(f.name);
    if (!rules.accept.includes(ext)) bad.push({ name: f.name, reason: { kind: 'type', ext } });
    else if (f.size > rules.maxBytes) bad.push({ name: f.name, reason: { kind: 'size', size: f.size, max: rules.maxBytes } });
    else if (f.size > room) bad.push({ name: f.name, reason: { kind: 'room', left: Math.max(0, room) } });
    else {
      room -= f.size;
      ok.push(f);
    }
  }
  return { ok, bad };
}

/** True when a drag carries files (and not text or a link). */
export function uploadDragHasFiles(types: readonly string[] | undefined): boolean {
  return !!types && Array.prototype.includes.call(types, 'Files');
}
