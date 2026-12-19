/** The platform's modifier: `{ glyph: '⌘', word: 'Command' }` on a Mac or iOS, `{ glyph: 'Ctrl ', word: 'Control' }` elsewhere. */
export function kanbanModKey(): { glyph: string; word: string } {
  const mac = typeof navigator !== 'undefined' && /Mac|iP(hone|ad|od)/.test(navigator.platform || navigator.userAgent);
  return mac ? { glyph: '⌘', word: 'Command' } : { glyph: 'Ctrl ', word: 'Control' };
}
