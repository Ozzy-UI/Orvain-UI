/**
 * The large toolbar's model (Large toolbar block, rich editor family), shared
 * by the React and Vue components on top of the basic toolbar's fonts, sizes
 * and spans (`basicToolbar.ts`) and the document model (`documentEditor.ts`):
 * the file chips the attach button adds to the document.
 */

/** A file attached to the document, shown as a chip (icon, name, size). */
export interface EditorAttachment {
  /** Stable id (list key). */
  id: string;
  /** File name, e.g. "launch-brief.pdf". */
  name: string;
  /** Size as shown, e.g. "240 KB". */
  size?: string;
}

/** A byte count as a chip shows it: "512 B", "240 KB", "1.2 MB", "3.4 GB". */
export function formatEditorFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '';
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  const units = ['KB', 'MB', 'GB'] as const;
  let value = bytes / 1024;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  const shown = value >= 10 || unit === 0 ? Math.round(value) : Math.round(value * 10) / 10;
  return `${shown} ${units[unit]}`;
}

let attachmentSeq = 0;

/** A picked file as an attachment chip (a fresh id, its name and its size). */
export function editorAttachmentFromFile(file: Pick<File, 'name' | 'size'>): EditorAttachment {
  attachmentSeq += 1;
  return { id: `file-${Date.now().toString(36)}-${attachmentSeq}`, name: file.name, size: formatEditorFileSize(file.size) };
}
