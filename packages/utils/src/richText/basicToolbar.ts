/**
 * The basic toolbar's model (Basic toolbar block, rich editor family), shared
 * by the React and Vue components on top of the document model in
 * `documentEditor.ts`: the fonts and sizes it offers, the four alignments,
 * font and size spans over the selection, and which buttons fold into ⋮ as
 * the bar's container narrows (by priority, so the bar never scrolls) — for
 * the one-pill Basic toolbar and the two-pill Segmented toolbar.
 */
import { editorRangeIn } from './documentEditor';

/** The four alignments of the align menu. */
export type EditorAlignment = 'left' | 'center' | 'right' | 'justify';

/** Alignments in menu order, each with its editing command. */
export const EDITOR_ALIGNMENTS: ReadonlyArray<{ key: EditorAlignment; command: string }> = [
  { key: 'left', command: 'justifyLeft' },
  { key: 'center', command: 'justifyCenter' },
  { key: 'right', command: 'justifyRight' },
  { key: 'justify', command: 'justifyFull' },
];

/**
 * Fonts of the font menu. `value: null` is the editor's own font (no span); the
 * others are typography tokens, so a span reads `font-family: var(--orvain-…)`.
 */
export const BASIC_TOOLBAR_FONTS: ReadonlyArray<{ key: string; value: string | null }> = [
  { key: 'Satoshi', value: null },
  { key: 'Fraunces', value: 'var(--orvain-typography-font-family-secondary)' },
  { key: 'JetBrains Mono', value: 'var(--orvain-typography-font-family-mono)' },
];

/** Sizes of the size menu: the type scale, xs (12px) to 2xl (24px). */
export const BASIC_TOOLBAR_SIZES: ReadonlyArray<string> = ['12px', '14px', '16px', '18px', '20px', '24px'];

/**
 * The size menu's first option, "Default": no size span, the page's own size.
 * Its value in the menu (a size is always `<n>px`, so it cannot collide).
 */
export const BASIC_TOOLBAR_DEFAULT_SIZE = 'default';

/** The buttons that fold into ⋮, in bar order. */
export type BasicToolbarItem = 'font' | 'size' | 'color' | 'strike' | 'lists' | 'align' | 'mention' | 'callout';

/** The fold level at which each button goes into ⋮ (1 goes first). */
const BASIC_TOOLBAR_PRIORITY: Readonly<Record<BasicToolbarItem, 1 | 2 | 3 | 4>> = {
  align: 1,
  font: 2,
  size: 2,
  mention: 2,
  callout: 2,
  color: 3,
  strike: 3,
  lists: 4,
};

/** How far the bar has folded for its container's width: 0 (all shown) to 4. At 3 and up the bar is compact. */
export function basicToolbarFold(width: number): 0 | 1 | 2 | 3 | 4 {
  if (width <= 300) return 4;
  if (width <= 520) return 3;
  if (width <= 700) return 2;
  if (width <= 860) return 1;
  return 0;
}

/** Whether a button sits in ⋮ at this fold level. */
export const basicToolbarFolded = (fold: number, item: BasicToolbarItem): boolean => fold >= BASIC_TOOLBAR_PRIORITY[item];

/** The Segmented toolbar's foldable buttons (the type pill never folds; the pills wrap instead). */
export type SegmentedToolbarItem = 'strike' | 'checklist' | 'align' | 'mention' | 'callout';

/** The fold level at which each formatting-pill button goes into ⋮ in the Segmented toolbar. */
const SEGMENTED_TOOLBAR_PRIORITY: Readonly<Record<SegmentedToolbarItem, 1 | 2 | 3>> = {
  align: 1,
  mention: 2,
  callout: 2,
  strike: 3,
  checklist: 3,
};

/**
 * How far the Segmented toolbar has folded for its container's width: 0 (all
 * shown) to 3 (align at 940px, mention and callout at 820, strikethrough and
 * checklist at 420). At 3 the bar is compact (32px buttons).
 */
export function segmentedToolbarFold(width: number): 0 | 1 | 2 | 3 {
  if (width <= 420) return 3;
  if (width <= 820) return 2;
  if (width <= 940) return 1;
  return 0;
}

/** EditorFormatBar layouts: one pill (Basic toolbar) or a type pill and a formatting pill (Segmented toolbar). */
export type EditorFormatBarLayout = 'single' | 'segmented';

/** Every button of the format bar that can fold, in bar order (⋮ lists the folded ones in this order). */
export type EditorFormatBarItem =
  | 'font' | 'size' | 'color' | 'strike' | 'bulleted' | 'numbered' | 'checklist' | 'align' | 'mention' | 'callout';

export const EDITOR_FORMAT_BAR_ORDER: ReadonlyArray<EditorFormatBarItem> = [
  'font', 'size', 'color', 'strike', 'bulleted', 'numbered', 'checklist', 'align', 'mention', 'callout',
];

/** The format bar's fold level for its layout and container width. Compact from level 3 in both. */
export const editorFormatBarFold = (layout: EditorFormatBarLayout, width: number): 0 | 1 | 2 | 3 | 4 =>
  layout === 'segmented' ? segmentedToolbarFold(width) : basicToolbarFold(width);

/** Whether a format bar button sits in ⋮ at this fold level. */
export function editorFormatBarFolded(layout: EditorFormatBarLayout, fold: number, item: EditorFormatBarItem): boolean {
  if (layout === 'segmented') {
    const level = SEGMENTED_TOOLBAR_PRIORITY[item as SegmentedToolbarItem];
    return level !== undefined && fold >= level;
  }
  return basicToolbarFolded(fold, item === 'bulleted' || item === 'numbered' || item === 'checklist' ? 'lists' : item);
}

function closestIn(root: HTMLElement, node: Node | null, selector: string): HTMLElement | null {
  let el: Node | null = node;
  while (el && el !== root) {
    if (el.nodeType === 1 && (el as Element).matches(selector)) return el as HTMLElement;
    el = el.parentNode;
  }
  return null;
}

/** Alignment of the caret's block, justified included. */
export function editorAlignmentAt(root: HTMLElement): EditorAlignment {
  const block = closestIn(root, editorRangeIn(root)?.startContainer ?? null, 'p, h1, h2, h3, li, blockquote, div');
  const align = block?.style.textAlign;
  return align === 'center' || align === 'right' || align === 'justify' ? align : 'left';
}

/** The nearest inline `font-family` / `font-size` around the caret, or '' for the editor's own. */
export function editorInlineStyleAt(root: HTMLElement, prop: 'fontFamily' | 'fontSize'): string {
  const range = editorRangeIn(root);
  let el: Node | null = range?.startContainer ?? null;
  // A range that starts between nodes (a span just selected) reads from the node it starts at.
  if (el && el.nodeType === 1 && range && el.childNodes[range.startOffset]) el = el.childNodes[range.startOffset]!;
  while (el && el !== root) {
    if (el.nodeType === 1) {
      const value = (el as HTMLElement).style?.[prop];
      if (value) return value;
    }
    el = el.parentNode;
  }
  return '';
}

/**
 * The font menu's key for the caret's font, else the editor's own (first
 * entry). A token font matches by its `var(--orvain-…)` value; a font named
 * in older html matches by the first family it lists.
 */
export function editorFontAt(root: HTMLElement): string {
  const raw = editorInlineStyleAt(root, 'fontFamily');
  const compact = raw.replace(/\s+/g, '');
  const byValue = BASIC_TOOLBAR_FONTS.find((f) => f.value && f.value.replace(/\s+/g, '') === compact);
  if (byValue) return byValue.key;
  const family = raw.split(',')[0]?.replace(/['"]/g, '').trim().toLowerCase() ?? '';
  const hit = BASIC_TOOLBAR_FONTS.find((f) => f.key.toLowerCase() === family);
  return (hit ?? BASIC_TOOLBAR_FONTS[0]!).key;
}

/**
 * Sets the font or size of the selection with a `<span style>` (`null` takes
 * the font back to the editor's own). A collapsed caret applies to its whole
 * block. Afterwards the new text is selected again, so a colour picked next
 * lands on the same words.
 */
export function applyEditorInlineStyle(root: HTMLElement, prop: 'fontFamily' | 'fontSize', value: string | null): void {
  const doc = root.ownerDocument;
  const range = editorRangeIn(root);
  if (!range) return;
  if (range.collapsed) {
    const block = closestIn(root, range.startContainer, 'p, h1, h2, h3, li, blockquote, pre, div');
    if (!block || !block.textContent?.trim()) return;
    const whole = doc.createRange();
    whole.selectNodeContents(block);
    doc.getSelection()?.removeAllRanges();
    doc.getSelection()?.addRange(whole);
  }
  doc.execCommand('styleWithCSS', false, 'false');
  doc.execCommand('fontSize', false, '7');
  const made: Node[] = [];
  root.querySelectorAll<HTMLElement>('font[size="7"]').forEach((font) => {
    // The new value wins over the same property set earlier inside the words.
    font.querySelectorAll<HTMLElement>('[style]').forEach((el) => {
      el.style[prop] = '';
      if (!el.getAttribute('style')) el.removeAttribute('style');
      if (el.localName === 'span' && el.attributes.length === 0) el.replaceWith(...Array.from(el.childNodes));
    });
    if (value) {
      const span = doc.createElement('span');
      span.style[prop] = value;
      while (font.firstChild) span.appendChild(font.firstChild);
      font.replaceWith(span);
      made.push(span);
    } else {
      const kids = Array.from(font.childNodes);
      font.replaceWith(...kids);
      made.push(...kids);
    }
  });
  if (!made.length) return;
  const r = doc.createRange();
  r.setStartBefore(made[0]!);
  r.setEndAfter(made[made.length - 1]!);
  doc.getSelection()?.removeAllRanges();
  doc.getSelection()?.addRange(r);
}

/**
 * Inserts block markup (a callout) after the caret's top-level block — never
 * inside a heading or a sentence — and puts the caret at the end of the first
 * inserted block.
 */
export function insertEditorBlockAfterCaret(root: HTMLElement, html: string): void {
  const doc = root.ownerDocument;
  let block: Node | null = editorRangeIn(root)?.startContainer ?? null;
  while (block && block.parentNode !== root) block = block.parentNode;
  const holder = doc.createElement('div');
  holder.innerHTML = html;
  const nodes = Array.from(holder.childNodes);
  if (!nodes.length) return;
  if (block) (block as Element).after(...nodes);
  else root.append(...nodes);
  const r = doc.createRange();
  r.selectNodeContents(nodes[0]!);
  r.collapse(false);
  doc.getSelection()?.removeAllRanges();
  doc.getSelection()?.addRange(r);
}
