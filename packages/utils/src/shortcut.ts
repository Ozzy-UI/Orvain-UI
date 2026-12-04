/**
 * Keyboard shortcuts written the `aria-keyshortcuts` way: modifiers and one
 * key joined by "+", e.g. "Meta+K", "Control+Shift+P" or "/". `Mod` stands
 * for the platform's command key and matches Meta (⌘) or Control, so one
 * shortcut works on every platform without detecting it.
 */

const MODIFIERS = ['Mod', 'Meta', 'Control', 'Alt', 'Shift'] as const;
type Modifier = (typeof MODIFIERS)[number];

/** The modifiers (in order) and the key of a shortcut. */
export interface ParsedShortcut {
  modifiers: Modifier[];
  key: string;
}

/** Splits "Mod+Shift+K" into its modifiers and its key. */
export function parseShortcut(shortcut: string): ParsedShortcut {
  // A trailing "+" is the plus key itself ("Control++").
  const plusKey = shortcut.endsWith('++');
  const parts = (plusKey ? shortcut.slice(0, -2) : shortcut).split('+').map((p) => p.trim());
  const key = plusKey ? '+' : (parts.pop() ?? '');
  const modifiers = parts.filter((p): p is Modifier => (MODIFIERS as readonly string[]).includes(p));
  return { modifiers, key };
}

/** The `aria-keyshortcuts` value: `Mod` is listed as both Meta and Control. */
export function shortcutAria(shortcut: string): string {
  if (!/(^|\+)Mod\+/.test(shortcut)) return shortcut;
  return `${shortcut.replace(/(^|\+)Mod\+/, '$1Meta+')} ${shortcut.replace(/(^|\+)Mod\+/, '$1Control+')}`;
}

const GLYPHS: Record<Modifier, string> = { Mod: '⌘', Meta: '⌘', Control: 'Ctrl ', Alt: '⌥', Shift: '⇧' };

/** The keycap text of a shortcut: "Mod+K" → "⌘K", "Control+K" → "Ctrl K". */
export function shortcutLabel(shortcut: string): string {
  const { modifiers, key } = parseShortcut(shortcut);
  const cap = key.length === 1 ? key.toUpperCase() : key;
  return `${modifiers.map((m) => GLYPHS[m]).join('')}${cap}`;
}

/** The fields of a keyboard event that `matchesShortcut` reads. */
export interface ShortcutKeyEvent {
  key: string;
  metaKey: boolean;
  ctrlKey: boolean;
  altKey: boolean;
  shiftKey: boolean;
}

/** Whether a key press is the shortcut: the key (any case) with exactly its modifiers. */
export function matchesShortcut(event: ShortcutKeyEvent, shortcut: string): boolean {
  const { modifiers, key } = parseShortcut(shortcut);
  if (event.key.toLowerCase() !== key.toLowerCase()) return false;
  if (modifiers.includes('Mod')) {
    if (!event.metaKey && !event.ctrlKey) return false;
  } else if (event.metaKey !== modifiers.includes('Meta') || event.ctrlKey !== modifiers.includes('Control')) {
    return false;
  }
  // Shift is only checked when the shortcut names it, or the key is a letter,
  // since a symbol such as "?" needs Shift on most layouts.
  const letter = /^[a-z]$/i.test(key);
  if (modifiers.includes('Shift') ? !event.shiftKey : letter && event.shiftKey) return false;
  return event.altKey === modifiers.includes('Alt');
}

/** Whether a key press happens while typing (a text field or an editable
 *  region), where a shortcut without Meta / Control must not fire. */
export function isTypingTarget(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  if (!el || typeof el.closest !== 'function') return false;
  return el.isContentEditable || !!el.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]');
}

/** Whether a shortcut fires inside text fields too (it holds Mod, Meta or Control). */
export function shortcutWorksWhileTyping(shortcut: string): boolean {
  const { modifiers } = parseShortcut(shortcut);
  return modifiers.some((m) => m === 'Mod' || m === 'Meta' || m === 'Control');
}
