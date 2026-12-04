/**
 * The document model of the editor blocks (Document editor and the rest of the
 * rich editor family), shared by the React and Vue components. The stored HTML
 * stays plain and semantic — a mention is `<span data-mention="cara">@Cara</span>`,
 * a callout `<div data-callout="tip">…</div>`, a checklist
 * `<ul data-checklist><li data-checked>…</li></ul>` — and the editor dresses it
 * up in place with {@link decorateEditorDocument}: the mention's avatar and
 * profile-card button semantics, the callout's mark and label, the checklist's
 * checkboxes. {@link readEditorDocument} takes the dressing off again, so what an
 * editor reports is the same allow-listed HTML it was given.
 */
import { sanitizeEditorHtml } from './sanitizeHtml';

/** Marks an element the editor added for display only; it never reaches the value. */
export const EDITOR_DECORATION_ATTR = 'data-editor-deco';

/**
 * The rich editor family's shortcuts, `aria-keyshortcuts` style ("Mod" is ⌘ on
 * macOS, Ctrl elsewhere). RichEditor and the Document editor bind them and show
 * them in their toolbar tooltips.
 */
export const EDITOR_SHORTCUTS = {
  bold: 'Mod+B',
  italic: 'Mod+I',
  underline: 'Mod+U',
  strike: 'Mod+Shift+X',
  bulleted: 'Mod+Shift+8',
  numbered: 'Mod+Shift+7',
  checklist: 'Mod+Shift+9',
  link: 'Mod+K',
  undo: 'Mod+Z',
  redo: 'Mod+Shift+Z',
} as const;

/** A person who can be mentioned, or is present in the document. */
export interface EditorPerson {
  /** Stable id, written into the mention (`data-mention`). Letters, digits, `-` and `_`. */
  id: string;
  /** Full name, e.g. "Cara Brook". The mention shows the first name. */
  name: string;
  /** Initials on the avatar disc. Default: from the name. */
  initials?: string;
  /** An Avatar persona id (e.g. `caraBrook`): its disc colours and image. */
  persona?: string;
  /** Avatar image. Default: the initials on the disc. */
  avatarSrc?: string;
  /** Disc colour behind the initials (data, e.g. the persona colour). */
  avatarColor?: string;
  /** Initials colour on the disc. */
  avatarTextColor?: string;
  /** "Product designer · Design system". */
  role?: string;
  /** "Editing this doc", "Online"… */
  status?: string;
  /** Local time with its place, "4:12 PM London". */
  localTime?: string;
  email?: string;
  /** Online now: a presence dot on the avatar. */
  online?: boolean;
}

/** The two callouts: a tip (bulb) and a note (clipboard). */
export type EditorCalloutKind = 'tip' | 'note';

/** One icon as markup: the registry definition's `viewBox` and inner `body`. */
export interface EditorIconMarkup {
  viewBox: string;
  body: string;
}

export interface DecorateEditorOptions {
  people?: ReadonlyArray<EditorPerson>;
  /** Label over the callout text ("Tip", "Note"). */
  calloutLabels?: Partial<Record<EditorCalloutKind, string>>;
  /** Mark beside the callout text. */
  calloutIcons?: Partial<Record<EditorCalloutKind, EditorIconMarkup>>;
  /** Mentions open a profile card: they become focusable buttons with `aria-haspopup`. Default true;
   *  false leaves them plain chips. */
  mentionCards?: boolean;
}

/** The block styles the text-style menus offer (`pre` is a code block). */
export type EditorBlockStyle = 'p' | 'h1' | 'h2' | 'blockquote' | 'pre';

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** "Cara Brook" → "CB". */
export function editorInitials(person: Pick<EditorPerson, 'name' | 'initials'>): string {
  if (person.initials) return person.initials.slice(0, 2);
  const parts = person.name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '';
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return ((parts[0]![0] ?? '') + (parts[parts.length - 1]![0] ?? '')).toUpperCase();
}

const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? name;

/** The stored markup of a mention, ready for `insertHTML`. */
export function editorMentionHtml(person: EditorPerson): string {
  const id = person.id.replace(/[^\w-]/g, '');
  return `<span data-mention="${id}">@${escapeHtml(firstName(person.name))}</span>&nbsp;`;
}

/** The stored markup of a callout, ready for `insertHTML`. */
export function editorCalloutHtml(kind: EditorCalloutKind, text: string): string {
  return `<div data-callout="${kind}">${escapeHtml(text)}</div><p><br></p>`;
}

const svgUrl = (icon: EditorIconMarkup) =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${icon.viewBox}" fill="none" stroke="black" stroke-width="1.5">${icon.body}</svg>`,
  )}")`;

/**
 * Dresses the stored markup up for editing. Safe to run again after every edit:
 * it only adds what is missing (a checklist item the browser just made gets its
 * checkbox; a mention pasted in gets its avatar).
 */
export function decorateEditorDocument(root: HTMLElement, options: DecorateEditorOptions = {}): void {
  const people = new Map((options.people ?? []).map((p) => [p.id, p]));

  root.querySelectorAll<HTMLElement>('span[data-mention]').forEach((el) => {
    const person = people.get(el.dataset.mention ?? '');
    el.setAttribute('contenteditable', 'false');
    if (options.mentionCards !== false) {
      el.tabIndex = 0;
      el.setAttribute('role', 'button');
      el.setAttribute('aria-haspopup', 'dialog');
      if (!el.hasAttribute('aria-expanded')) el.setAttribute('aria-expanded', 'false');
    }
    if (!person) return;
    if (!el.textContent?.trim()) el.textContent = `@${firstName(person.name)}`;
    el.setAttribute('aria-label', person.name);
    el.dataset.initials = person.avatarSrc ? '' : editorInitials(person);
    if (person.avatarColor) el.style.setProperty('--editor-mention-bg', person.avatarColor);
    if (person.avatarTextColor) el.style.setProperty('--editor-mention-fg', person.avatarTextColor);
    if (person.avatarSrc) el.style.setProperty('--editor-mention-img', `url("${person.avatarSrc.replace(/"/g, '%22')}")`);
  });

  root.querySelectorAll<HTMLElement>('div[data-callout]').forEach((el) => {
    const kind = (el.dataset.callout === 'note' ? 'note' : 'tip') as EditorCalloutKind;
    const label = options.calloutLabels?.[kind];
    if (label) el.dataset.label = label;
    const icon = options.calloutIcons?.[kind];
    if (icon) el.style.setProperty('--editor-callout-icon', svgUrl(icon));
  });

  root.querySelectorAll<HTMLElement>('blockquote cite').forEach((el) => {
    el.setAttribute('contenteditable', 'false');
  });

  root.querySelectorAll<HTMLLIElement>('ul[data-checklist] > li').forEach((li) => {
    let box = li.firstElementChild;
    if (!(box instanceof HTMLInputElement) || !box.hasAttribute(EDITOR_DECORATION_ATTR)) {
      // A new item the browser cloned from a ticked one starts unticked.
      if (!li.textContent?.trim()) li.removeAttribute('data-checked');
      box = li.ownerDocument.createElement('input');
      box.setAttribute(EDITOR_DECORATION_ATTR, '');
      (box as HTMLInputElement).type = 'checkbox';
      box.setAttribute('contenteditable', 'false');
      (box as HTMLInputElement).checked = li.hasAttribute('data-checked');
      li.insertBefore(box, li.firstChild);
    }
    const input = box as HTMLInputElement;
    input.setAttribute('aria-label', li.textContent?.trim() ?? '');
  });
  // A checkbox the browser carried out of its list (the list was turned off) goes.
  root.querySelectorAll<HTMLInputElement>(`input[${EDITOR_DECORATION_ATTR}]`).forEach((input) => {
    if (!input.parentElement?.matches('ul[data-checklist] > li')) input.remove();
  });
}

/** Ticks or unticks a checklist item from its checkbox (call from the `change` event). */
export function toggleEditorChecklistItem(input: HTMLInputElement): void {
  const li = input.closest('li');
  if (!li) return;
  if (input.checked) li.setAttribute('data-checked', '');
  else li.removeAttribute('data-checked');
}

/** The document's value: the decorations taken off, cleaned to the editor allow-list. */
export function readEditorDocument(root: HTMLElement): string {
  const clone = root.cloneNode(true) as HTMLElement;
  clone.querySelectorAll(`[${EDITOR_DECORATION_ATTR}]`).forEach((el) => el.remove());
  return sanitizeEditorHtml(clone.innerHTML);
}

const BLOCKS = new Set(['p', 'div', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'li', 'ul', 'ol', 'blockquote', 'pre', 'cite', 'br']);

/** The document's words: its text, with block boundaries counted as spaces. */
export function editorDocumentWords(root: HTMLElement): number {
  const parts: string[] = [];
  const walk = (node: Node) => {
    node.childNodes.forEach((child) => {
      if (child.nodeType === 3) parts.push(child.textContent ?? '');
      else if (child.nodeType === 1) {
        const block = BLOCKS.has((child as Element).localName);
        if (block) parts.push(' ');
        walk(child);
        if (block) parts.push(' ');
      }
    });
  };
  walk(root);
  return editorWordCount(parts.join(''));
}

/** Words in a text (anything between spaces). */
function editorWordCount(text: string): number {
  return (text.trim().match(/\S+/g) ?? []).length;
}

/** Minutes to read a number of words at 200 a minute, at least one. */
export function editorReadMinutes(words: number): number {
  return Math.max(1, Math.round(words / 200));
}

/** The selection's range when it sits inside `root`. */
export function editorRangeIn(root: HTMLElement): Range | null {
  const sel = root.ownerDocument.getSelection();
  if (!sel || sel.rangeCount === 0 || !root.contains(sel.anchorNode)) return null;
  return sel.getRangeAt(0);
}

/** Puts a saved range back (focus first: a menu or a box took it). */
export function restoreEditorRange(root: HTMLElement, range: Range | null): void {
  root.focus({ preventScroll: true });
  if (!range || !root.contains(range.startContainer)) return;
  const sel = root.ownerDocument.getSelection();
  sel?.removeAllRanges();
  sel?.addRange(range);
}

/** Words in the current selection inside `root`. */
export function editorSelectedWords(root: HTMLElement): number {
  const range = editorRangeIn(root);
  if (!range || range.collapsed) return 0;
  return editorWordCount(range.toString());
}

function closestIn(root: HTMLElement, node: Node | null, selector: string): HTMLElement | null {
  let el: Node | null = node;
  while (el && el !== root) {
    if (el.nodeType === 1 && (el as Element).matches(selector)) return el as HTMLElement;
    el = el.parentNode;
  }
  return null;
}

/** The block style under the caret: a heading, a quote, a code block or (anything else) a paragraph. */
export function editorBlockStyleAt(root: HTMLElement): EditorBlockStyle {
  const range = editorRangeIn(root);
  const block = closestIn(root, range?.startContainer ?? null, 'h1, h2, blockquote, pre, p, li, div');
  const tag = block?.localName;
  return tag === 'h1' || tag === 'h2' || tag === 'blockquote' || tag === 'pre' ? tag : 'p';
}

/** Turns the caret's block into a paragraph, heading, quote or code block. */
export function setEditorBlockStyle(root: HTMLElement, style: EditorBlockStyle): void {
  const doc = root.ownerDocument;
  const range = editorRangeIn(root);
  const quote = closestIn(root, range?.startContainer ?? null, 'blockquote');
  if (quote && style !== 'blockquote') {
    // A quote holds its credit too: keep the words, drop the credit.
    const p = doc.createElement(style);
    quote.querySelectorAll('cite').forEach((c) => c.remove());
    p.innerHTML = quote.innerHTML.trim() || '<br>';
    quote.replaceWith(p);
    const r = doc.createRange();
    r.selectNodeContents(p);
    r.collapse(false);
    doc.getSelection()?.removeAllRanges();
    doc.getSelection()?.addRange(r);
    return;
  }
  doc.execCommand('formatBlock', false, `<${style}>`);
}

/** Which list the caret is in. */
export function editorListAt(root: HTMLElement): 'bulleted' | 'numbered' | 'checklist' | null {
  const list = closestIn(root, editorRangeIn(root)?.startContainer ?? null, 'ul, ol');
  if (!list) return null;
  if (list.localName === 'ol') return 'numbered';
  return list.hasAttribute('data-checklist') ? 'checklist' : 'bulleted';
}

/** The collapsed caret as a count of text characters from the start of `root` (null otherwise). */
function caretTextOffset(root: HTMLElement): number | null {
  const range = editorRangeIn(root);
  if (!range || !range.collapsed) return null;
  const r = root.ownerDocument.createRange();
  r.selectNodeContents(root);
  r.setEnd(range.startContainer, range.startOffset);
  return r.toString().length;
}

/** Puts a collapsed caret back at a text offset from the start of `root`. */
function setCaretTextOffset(root: HTMLElement, offset: number): void {
  const doc = root.ownerDocument;
  const walker = doc.createTreeWalker(root, 4 /* NodeFilter.SHOW_TEXT */);
  let left = offset;
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const len = node.textContent?.length ?? 0;
    if (left <= len) {
      const r = doc.createRange();
      r.setStart(node, left);
      r.collapse(true);
      doc.getSelection()?.removeAllRanges();
      doc.getSelection()?.addRange(r);
      return;
    }
    left -= len;
  }
}

/** Turns the caret's block into a list of the kind, or back into paragraphs when it already is one.
 *  A collapsed caret keeps its place in the text (the browser's list command can drop it at the
 *  start of the item). */
export function toggleEditorList(root: HTMLElement, kind: 'bulleted' | 'numbered' | 'checklist'): void {
  const caret = caretTextOffset(root);
  toggleList(root, kind);
  if (caret !== null && caretTextOffset(root) !== caret) setCaretTextOffset(root, caret);
}

function toggleList(root: HTMLElement, kind: 'bulleted' | 'numbered' | 'checklist'): void {
  const doc = root.ownerDocument;
  const current = editorListAt(root);
  if (current === kind) {
    doc.execCommand(kind === 'numbered' ? 'insertOrderedList' : 'insertUnorderedList');
    return;
  }
  if (kind === 'numbered') {
    // The browser turns a bulleted list (or a paragraph) into a numbered one.
    doc.execCommand('insertOrderedList');
    return;
  }
  if (current === null || current === 'numbered') doc.execCommand('insertUnorderedList');
  const list = closestIn(root, editorRangeIn(root)?.startContainer ?? null, 'ul');
  if (!list) return;
  if (kind === 'checklist') list.setAttribute('data-checklist', '');
  else list.removeAttribute('data-checklist');
}

/** Alignment of the caret's block. */
export function editorAlignAt(root: HTMLElement): 'left' | 'center' | 'right' {
  const block = closestIn(root, editorRangeIn(root)?.startContainer ?? null, 'p, h1, h2, h3, li, blockquote, div');
  const align = block?.style.textAlign;
  return align === 'center' || align === 'right' ? align : 'left';
}

/** Links the selection, or inserts the address as a link at a collapsed caret. */
export function insertEditorLink(root: HTMLElement, href: string): void {
  const doc = root.ownerDocument;
  const range = editorRangeIn(root);
  if (range && !range.collapsed) doc.execCommand('createLink', false, href);
  else doc.execCommand('insertHTML', false, `<a href="${escapeHtml(href)}">${escapeHtml(href)}</a>&nbsp;`);
}
