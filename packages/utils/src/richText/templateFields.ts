/**
 * Template fields and token text colours of RichEditor (opt-in features).
 *
 * A template field is a fill-in blank inside the text:
 * `<span data-field="who" data-placeholder="who benefits">who benefits</span>`.
 * While empty it holds its placeholder as text (so the caret can enter it and typing
 * replaces it once it is selected); it counts as filled once its text is its own.
 * The editor marks the filled and the current field with display-only attributes
 * (`data-field-filled`, `data-field-current`) that the sanitiser drops again, so the
 * reported value carries only `data-field` and `data-placeholder`.
 *
 * A token colour paints the selection with one of a fixed palette of Orvain colour
 * tokens: `<span data-color="blue">`. The stylesheet maps each key to its token, so
 * the content never carries a literal colour.
 */

import type { OrvainMessageKey } from '../i18n/types';
import { editorRangeIn } from './documentEditor';

/** Selector of a template field. */
export const EDITOR_FIELD_SELECTOR = 'span[data-field]';
/** Display-only marks of a field: filled, and the one being filled in. */
export const EDITOR_FIELD_FILLED_ATTR = 'data-field-filled';
export const EDITOR_FIELD_CURRENT_ATTR = 'data-field-current';

/** A template field as RichEditor reports it. */
export interface EditorField {
  /** The field's `data-field` name. */
  name: string;
  /** The field's `data-placeholder`. */
  placeholder: string;
  /** Holds text of its own (not its placeholder). */
  filled: boolean;
  /** The caret is in it. */
  current: boolean;
}

/** The template fields of an editor, in document order. */
export const editorFieldElements = (root: HTMLElement) => [...root.querySelectorAll<HTMLElement>(EDITOR_FIELD_SELECTOR)];

/** Whether a field holds text of its own. */
export function editorFieldFilled(field: HTMLElement): boolean {
  const text = field.textContent ?? '';
  return text.trim() !== '' && text !== (field.getAttribute('data-placeholder') ?? '');
}

/** The field the caret is in, or `null`. */
export function editorFieldAt(root: HTMLElement): HTMLElement | null {
  let n: Node | null = editorRangeIn(root)?.startContainer ?? null;
  while (n && n !== root) {
    if (n.nodeType === 1 && (n as Element).matches(EDITOR_FIELD_SELECTOR)) return n as HTMLElement;
    n = n.parentNode;
  }
  return null;
}

/** Marks every field filled or not, and `current` as the one being filled in (display only). */
export function markEditorFields(root: HTMLElement, current: HTMLElement | null): void {
  editorFieldElements(root).forEach((f) => {
    f.toggleAttribute(EDITOR_FIELD_FILLED_ATTR, editorFieldFilled(f));
    f.toggleAttribute(EDITOR_FIELD_CURRENT_ATTR, f === current);
  });
}

/** The fields as reported: name, placeholder, filled and current. */
export function readEditorFields(root: HTMLElement): EditorField[] {
  return editorFieldElements(root).map((f) => ({
    name: f.getAttribute('data-field') ?? '',
    placeholder: f.getAttribute('data-placeholder') ?? '',
    filled: editorFieldFilled(f),
    current: f.hasAttribute(EDITOR_FIELD_CURRENT_ATTR),
  }));
}

/** Selects a field's text, so typing replaces it, and marks it current. */
export function selectEditorField(root: HTMLElement, field: HTMLElement): void {
  const doc = root.ownerDocument;
  const r = doc.createRange();
  const tn = field.firstChild;
  if (tn && tn.nodeType === 3 && field.childNodes.length === 1) {
    r.setStart(tn, 0);
    r.setEnd(tn, (tn as Text).length);
  } else r.selectNodeContents(field);
  const s = doc.getSelection();
  s?.removeAllRanges();
  s?.addRange(r);
  markEditorFields(root, field);
}

/** The field Tab (or Shift+Tab) moves to; `null` past the first or last, so Tab leaves the editor. */
export function nextEditorField(root: HTMLElement, back: boolean): HTMLElement | null {
  const fields = editorFieldElements(root);
  const cur = editorFieldAt(root);
  if (cur) return fields[fields.indexOf(cur) + (back ? -1 : 1)] ?? null;
  const r = editorRangeIn(root);
  if (!r) return (back ? fields.at(-1) : fields[0]) ?? null;
  if (back) return fields.filter((f) => r.comparePoint(f, 0) < 0).pop() ?? null;
  return fields.find((f) => r.comparePoint(f, 0) > 0) ?? null;
}

/** The first field without text of its own (where keyboard focus starts). */
export const firstEmptyEditorField = (root: HTMLElement) => editorFieldElements(root).find((f) => !editorFieldFilled(f)) ?? null;

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string);

/**
 * A template source as RichEditor HTML: `{placeholder}` becomes a template field named
 * by its position (`data-field="0"`), `\n` a line break and `*bold*` bold. `filled`
 * fills fields by position.
 */
export function editorTemplateHtml(src: string, filled: Record<number, string> = {}): string {
  let n = -1;
  const out = esc(src)
    .replace(/\{([^}]*)\}/g, (_, ph: string) => {
      n += 1;
      const v = filled[n];
      return `<span data-field="${n}" data-placeholder="${ph}">${v ? esc(v) : ph}</span>`;
    })
    .replace(/\*([^*]+)\*/g, '<b>$1</b>')
    .replace(/\n/g, '<br>');
  return `<p>${out}</p>`;
}

/** How many fields a template source has. */
export const editorTemplateFieldCount = (src: string) => (src.match(/\{[^}]*\}/g) ?? []).length;

/* ── Token text colours ─────────────────────────────────────── */

/** The text colours of RichEditor's colour tool: each an Orvain colour token. `default` takes the colour off. */
export const EDITOR_TOKEN_COLORS = [
  { key: 'default', token: null, label: 'editor.editorToolbar.colorDefault' },
  { key: 'grey', token: '--orvain-color-content-muted', label: 'editor.documentEditorBlock.colorGrey' },
  { key: 'blue', token: '--orvain-color-brand-content-default', label: 'editor.shared.colorBlue' },
  { key: 'green', token: '--orvain-color-success-content-default', label: 'editor.shared.colorGreen' },
  { key: 'amber', token: '--orvain-color-warning-content-default', label: 'editor.documentEditorBlock.colorAmber' },
  { key: 'red', token: '--orvain-color-error-content-default', label: 'editor.shared.colorRed' },
  { key: 'purple', token: '--orvain-color-content-purple', label: 'editor.documentEditorBlock.colorPurple' },
] as const satisfies ReadonlyArray<{ key: string; token: string | null; label: OrvainMessageKey }>;

export type EditorTokenColor = (typeof EDITOR_TOKEN_COLORS)[number]['key'];

/** The CSS value of a token colour (`var(--orvain-…)`), or `null` for `default`. */
export function editorTokenColorValue(key: EditorTokenColor): string | null {
  const token = EDITOR_TOKEN_COLORS.find((c) => c.key === key)?.token;
  return token ? `var(${token})` : null;
}

/** The swatch fill of a palette colour: its token, the ink for `default`. */
export const editorTokenColorFill = (key: EditorTokenColor): string =>
  editorTokenColorValue(key) ?? 'var(--orvain-color-content-primary)';

/** The message key naming a palette colour. */
export const editorTokenColorLabel = (key: EditorTokenColor): OrvainMessageKey =>
  EDITOR_TOKEN_COLORS.find((c) => c.key === key)?.label ?? 'editor.editorToolbar.colorDefault';

const TOKEN_KEYS = new Set<string>(EDITOR_TOKEN_COLORS.map((c) => c.key));
/** Whether a `data-color` value names a palette colour (`default` resets a colour inherited from around it). */
export const isEditorTokenColor = (key: string | null): key is EditorTokenColor => !!key && TOKEN_KEYS.has(key);

/** The token colour under the caret (`default` when the text has none). */
export function editorTokenColorAt(root: HTMLElement): EditorTokenColor {
  let n: Node | null = editorRangeIn(root)?.startContainer ?? null;
  while (n && n !== root) {
    if (n.nodeType === 1) {
      const key = (n as Element).getAttribute('data-color');
      if (isEditorTokenColor(key)) return key;
    }
    n = n.parentNode;
  }
  return 'default';
}

const SENTINEL = 'rgb(1, 2, 3)';

/** Unwraps an element, keeping its children in place. */
const unwrap = (el: Element) => el.replaceWith(...Array.from(el.childNodes));

/**
 * Paints the selection with a token colour, or takes its colour off with `default`.
 * The browser's own colour command splits the selection into spans; each becomes a
 * `<span data-color>` (no inline colour), and colours inside it give way.
 */
export function applyEditorTokenColor(root: HTMLElement, key: EditorTokenColor): void {
  const doc = root.ownerDocument;
  try {
    doc.execCommand('styleWithCSS', false, 'true');
    doc.execCommand('foreColor', false, SENTINEL);
    doc.execCommand('styleWithCSS', false, 'false');
  } catch {
    return;
  }
  root.querySelectorAll<HTMLElement>('[style*="color"], font[color]').forEach((el) => {
    const isSentinel = el.style.color === SENTINEL || el.getAttribute('color') === '#010203';
    if (!isSentinel) return;
    el.style.removeProperty('color');
    el.removeAttribute('color');
    if (!el.getAttribute('style')) el.removeAttribute('style');
    // Colours inside the painted run give way to it.
    el.querySelectorAll('[data-color]').forEach((inner) => {
      inner.removeAttribute('data-color');
      if (inner.localName === 'span' && inner.attributes.length === 0) unwrap(inner);
    });
    const inherited = el.parentElement?.closest('[data-color]');
    if (key === 'default' && !(inherited && root.contains(inherited))) {
      if ((el.localName === 'span' || el.localName === 'font') && el.attributes.length === 0) unwrap(el);
      return;
    }
    if (el.localName === 'span' && el.attributes.length === 0) {
      el.setAttribute('data-color', key);
      return;
    }
    // A <font> or an element with other attributes: the colour goes on a span of its own.
    const span = doc.createElement('span');
    span.setAttribute('data-color', key);
    if (el.localName === 'font' && el.attributes.length === 0) {
      span.append(...Array.from(el.childNodes));
      el.replaceWith(span);
    } else {
      span.append(...Array.from(el.childNodes));
      el.append(span);
    }
  });
}
