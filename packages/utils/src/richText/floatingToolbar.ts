/**
 * The floating toolbar's model (Floating toolbar block, rich editor family),
 * shared by the React and Vue components on top of the document model in
 * `documentEditor.ts`: the selection the bar follows, where it goes (above the
 * words, or below when there is no room), and the "/" block menu typed on an
 * empty line.
 */
import { editorListAt, editorRangeIn, setEditorBlockStyle, toggleEditorList } from './documentEditor';

/** The blocks the "/" menu turns an empty line into. */
export type EditorSlashBlock = 'p' | 'h1' | 'h2' | 'bulleted' | 'blockquote' | 'pre' | 'hr';

/** The "/" menu in its order, each with the Markdown it stands for (shown as a hint). */
export const EDITOR_SLASH_BLOCKS: ReadonlyArray<{ key: EditorSlashBlock; hint: string }> = [
  { key: 'p', hint: '' },
  { key: 'h1', hint: '#' },
  { key: 'h2', hint: '##' },
  { key: 'bulleted', hint: '-' },
  { key: 'blockquote', hint: '>' },
  { key: 'pre', hint: '```' },
  { key: 'hr', hint: '---' },
];

const BLOCK_SELECTOR = 'p, h1, h2, h3, li, blockquote, pre, div';

function blockOf(root: HTMLElement, node: Node | null): HTMLElement | null {
  let el: Node | null = node;
  while (el && el !== root) {
    if (el.nodeType === 1 && (el as Element).matches(BLOCK_SELECTOR)) return el as HTMLElement;
    el = el.parentNode;
  }
  return null;
}

/** The selection the bar formats: a range inside `root` that holds some text, else null. */
export function editorTextSelection(root: HTMLElement): Range | null {
  const range = editorRangeIn(root);
  if (!range || range.collapsed || !range.toString().trim()) return null;
  return range;
}

/** The selection's box on screen (its block's box where ranges can't measure themselves). */
export function editorRangeRect(range: Range): DOMRect {
  if (typeof range.getBoundingClientRect === 'function') return range.getBoundingClientRect();
  const node = range.startContainer;
  const el = (node.nodeType === 1 ? node : node.parentElement) as Element | null;
  return el?.getBoundingClientRect() ?? new DOMRect();
}

/** Where the floating bar goes for a selection, in the coordinates of its positioned container. */
export interface EditorBarPlacement {
  left: number;
  top: number;
  /** True when it sits under the selection (no room above). */
  below: boolean;
  /** The pointer's x inside the bar, at the selection's middle. */
  arrow: number;
}

/** How `placeEditorBar` lines a bar up with the selection. */
export interface EditorBarPlacementOptions {
  /** Distance from the words. Default 10. */
  gap?: number;
  /** Clearance from the container's sides (and the screen's top / bottom). Default 8. */
  inset?: number;
  /** The pointer stays this far inside the bar's ends. Default 14. */
  arrowInset?: number;
  /** The side tried first: over the words (default) or under them (a panel that grows downwards). */
  prefer?: 'above' | 'below';
  /** Centred on the selection (default), or its end edge on the selection's end. */
  align?: 'center' | 'end';
  /** The screen's height, for `prefer: 'below'`: the bar flips above when it would run off the bottom. */
  viewportHeight?: number;
}

/**
 * Places a bar of `bar` size over `selection` (both viewport boxes), inside
 * `container`: centred on the selection, kept `inset` px clear of the
 * container's sides, `gap` px above it, or below when there is no room above.
 * With `prefer: 'below'` it goes under the words and flips above only when it
 * would leave the screen and there is room above.
 */
export function placeEditorBar(
  selection: Pick<DOMRect, 'left' | 'top' | 'bottom' | 'width'>,
  container: Pick<DOMRect, 'left' | 'top' | 'width'>,
  bar: { width: number; height: number },
  { gap = 10, inset = 8, arrowInset = 14, prefer = 'above', align = 'center', viewportHeight }: EditorBarPlacementOptions = {},
): EditorBarPlacement {
  const cx = selection.left + selection.width / 2 - container.left;
  const ex = selection.left + selection.width - container.left;
  const want = align === 'end' ? ex - bar.width : cx - bar.width / 2;
  const left = Math.max(inset, Math.min(want, container.width - bar.width - inset));
  const above = selection.top - container.top - bar.height - gap;
  const under = selection.bottom - container.top + gap;
  // No room inside the container above the words, or off the top of the screen.
  const roomAbove = !(above < inset || selection.top - bar.height - gap < inset);
  let below: boolean;
  if (prefer === 'below') {
    const roomUnder = viewportHeight == null || selection.bottom + gap + bar.height <= viewportHeight - inset;
    below = roomUnder || !roomAbove;
  } else {
    below = !roomAbove;
  }
  const arrow = Math.max(arrowInset, Math.min(bar.width - arrowInset, (align === 'end' ? ex : cx) - left));
  return { left, top: below ? under : above, below, arrow };
}

/** The "/query" typed on its own line: the block it is in and what follows the "/". */
export interface EditorSlashQuery {
  block: HTMLElement;
  query: string;
}

/** The "/" menu's query when the caret's block holds only "/" and a word after it. */
export function editorSlashQueryAt(root: HTMLElement): EditorSlashQuery | null {
  const range = editorRangeIn(root);
  if (!range || !range.collapsed) return null;
  const block = blockOf(root, range.startContainer);
  if (!block) return null;
  const text = (block.textContent ?? '').replace(/\u00a0/g, ' ');
  const m = /^\/(\S*)$/.exec(text);
  return m ? { block, query: m[1]! } : null;
}

/** The blocks whose label contains the query (case-insensitive), in menu order. */
export function filterEditorSlashBlocks(
  query: string,
  label: (key: EditorSlashBlock) => string,
): EditorSlashBlock[] {
  const q = query.trim().toLowerCase();
  return EDITOR_SLASH_BLOCKS.map((b) => b.key).filter((k) => !q || label(k).toLowerCase().includes(q));
}

function caretAtStart(el: HTMLElement) {
  const doc = el.ownerDocument;
  const r = doc.createRange();
  r.setStart(el, 0);
  r.collapse(true);
  doc.getSelection()?.removeAllRanges();
  doc.getSelection()?.addRange(r);
}

/** Clears the "/query" line and turns it into the block (a divider adds an empty line after it). */
export function applyEditorSlashBlock(root: HTMLElement, block: HTMLElement, kind: EditorSlashBlock): void {
  const doc = root.ownerDocument;
  block.textContent = '';
  block.appendChild(doc.createElement('br'));
  caretAtStart(block);
  if (kind === 'hr') {
    if (block.parentNode === root && block.localName !== 'li') {
      const p = doc.createElement('p');
      p.appendChild(doc.createElement('br'));
      block.replaceWith(doc.createElement('hr'), p);
      caretAtStart(p);
    } else {
      doc.execCommand('insertHorizontalRule');
    }
    return;
  }
  if (kind === 'bulleted') {
    if (editorListAt(root) !== 'bulleted') toggleEditorList(root, 'bulleted');
    return;
  }
  setEditorBlockStyle(root, kind);
}
