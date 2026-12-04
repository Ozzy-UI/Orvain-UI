/**
 * Copy to the clipboard, shared by IconButton / FlatButton `copy` and the
 * blocks that confirm a copy in their own way.
 */

/** How long a copy button holds its tick (ms). One time for every copy in the library. */
export const COPY_DONE_MS = 1600;

/**
 * Puts `text` on the clipboard. Never throws: on a page without clipboard
 * access (an insecure origin, a test) it does nothing and the caller still
 * confirms, so the control answers the same way everywhere.
 */
export function writeClipboard(text: string): void {
  try {
    const clip = typeof navigator !== 'undefined' ? navigator.clipboard : undefined;
    void clip?.writeText(text).catch(() => undefined);
  } catch {
    /* no clipboard */
  }
}
