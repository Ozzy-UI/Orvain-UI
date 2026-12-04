/**
 * The comment composer's model (Comment thread block, rich editor family),
 * shared by the React and Vue components on top of the document model in
 * `documentEditor.ts`: the "@query" the caret is typing, the people it
 * matches, turning it into a mention chip, inline code, and the length the
 * character count shows.
 */
import { editorMentionHtml, editorRangeIn, type EditorPerson } from './documentEditor';

/** The "@query" being typed at the caret: the text node, where its "@" is, and what follows it. */
export interface EditorMentionQuery {
  node: Text;
  /** Offset of the "@" in `node`. */
  offset: number;
  /** The letters typed after the "@" (may be empty). */
  query: string;
}

/**
 * The mention being typed: an "@" at the start of a line or after a space,
 * followed by letters, digits or `-` `_` `.` up to a collapsed caret.
 */
export function editorMentionQueryAt(root: HTMLElement): EditorMentionQuery | null {
  const range = editorRangeIn(root);
  if (!range || !range.collapsed) return null;
  const node = range.startContainer;
  if (node.nodeType !== 3) return null;
  const before = (node.textContent ?? '').slice(0, range.startOffset);
  const m = /(^|[\s\u00a0])@([\w.-]*)$/.exec(before);
  if (!m) return null;
  return { node: node as Text, offset: before.length - m[2]!.length - 1, query: m[2]! };
}

/** Where a word of the name starts with the query (case-insensitive), or -1. */
function editorNameMatch(name: string, query: string): number {
  if (!query) return -1;
  const lower = name.toLowerCase();
  const q = query.toLowerCase();
  if (lower.startsWith(q)) return 0;
  const at = lower.search(new RegExp(`\\s${q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`));
  return at < 0 ? -1 : at + 1;
}

/** People whose first or last name starts with the query; everyone for an empty one. */
export function filterEditorPeople<P extends Pick<EditorPerson, 'name'>>(people: ReadonlyArray<P>, query: string): P[] {
  if (!query) return [...people];
  return people.filter((p) => editorNameMatch(p.name, query) >= 0);
}

/** The name in three parts around the matched query (for underlining it). */
export function editorNameParts(name: string, query: string): [string, string, string] {
  const at = editorNameMatch(name, query);
  if (at < 0) return [name, '', ''];
  return [name.slice(0, at), name.slice(at, at + query.length), name.slice(at + query.length)];
}

/** Replaces the typed "@query" with the person's mention chip (or inserts one at the caret). */
export function insertEditorMention(root: HTMLElement, person: EditorPerson, at: EditorMentionQuery | null): void {
  const doc = root.ownerDocument;
  const sel = doc.getSelection();
  if (at && at.node.isConnected && root.contains(at.node) && sel) {
    const caret = editorRangeIn(root);
    const end = caret && caret.startContainer === at.node ? caret.startOffset : at.offset + 1 + at.query.length;
    const r = doc.createRange();
    r.setStart(at.node, at.offset);
    r.setEnd(at.node, Math.min(end, at.node.length));
    sel.removeAllRanges();
    sel.addRange(r);
  }
  doc.execCommand('insertHTML', false, editorMentionHtml(person));
}

/** The caret's box (for hanging the mention menu from it). */
export function editorCaretRect(root: HTMLElement): DOMRect | null {
  const range = editorRangeIn(root);
  if (!range) return null;
  const r = range.cloneRange();
  r.collapse(true);
  const rects = r.getClientRects?.();
  if (rects && rects.length > 0) return rects[0]!;
  const box = r.getBoundingClientRect?.();
  return box && (box.width || box.height) ? box : null;
}

/** Whether the caret sits in inline code. */
export function editorInCode(root: HTMLElement): boolean {
  let n: Node | null = editorRangeIn(root)?.startContainer ?? null;
  while (n && n !== root) {
    if (n.nodeType === 1 && (n as Element).localName === 'code') return true;
    n = n.parentNode;
  }
  return false;
}

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * Inline code: wraps the selection (or `placeholder` at a collapsed caret) in
 * `<code>`, or, inside code, takes the code off again.
 */
export function toggleEditorInlineCode(root: HTMLElement, placeholder = 'code'): void {
  const doc = root.ownerDocument;
  const range = editorRangeIn(root);
  let code: Node | null = range?.startContainer ?? null;
  while (code && code !== root && !(code.nodeType === 1 && (code as Element).localName === 'code')) code = code.parentNode;
  if (code && code !== root) {
    const el = code as HTMLElement;
    const text = doc.createTextNode(el.textContent ?? '');
    el.replaceWith(text);
    const r = doc.createRange();
    r.selectNodeContents(text);
    doc.getSelection()?.removeAllRanges();
    doc.getSelection()?.addRange(r);
    return;
  }
  const text = range && !range.collapsed ? range.toString() : placeholder;
  doc.execCommand('insertHTML', false, `<code>${escapeHtml(text)}</code>&nbsp;`);
}

/** The comment's length as the count shows it: its text, a mention counted as its "@Name". */
export function editorTextLength(root: HTMLElement): number {
  return (root.textContent ?? '').replace(/\u00a0/g, ' ').trim().length;
}

/** Whether there is anything to send: text or a mention. */
export function editorHasContent(root: HTMLElement): boolean {
  return editorTextLength(root) > 0 || root.querySelector('[data-mention]') != null;
}
