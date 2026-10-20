/**
 * Block quotes in editors built on the browser's own editing commands
 * (`RichEditor`). `TextAreaWithToolbar` keeps quotes in its document model instead.
 */

/** The `<blockquote>` inside `root` that holds the selection's start, if any. */
export function blockquoteAtSelection(root: Element): HTMLQuoteElement | null {
  const sel = root.ownerDocument.getSelection();
  let node: Node | null = sel && sel.rangeCount > 0 ? sel.anchorNode : null;
  if (!node || !root.contains(node)) return null;
  for (; node && node !== root; node = node.parentNode) {
    if (node.nodeType === 1 && (node as Element).localName === 'blockquote') return node as HTMLQuoteElement;
  }
  return null;
}

/**
 * Quotes the selected paragraphs, or unquotes them when the selection is
 * already in a quote. Returns whether the selection ends up quoted.
 */
export function toggleBlockquote(root: Element): boolean {
  const doc = root.ownerDocument;
  if (!blockquoteAtSelection(root)) {
    doc.execCommand('formatBlock', false, 'blockquote');
    return !!blockquoteAtSelection(root);
  }
  doc.execCommand('formatBlock', false, 'p');
  // A quote around paragraphs (<blockquote><p>…</p></blockquote>) survives
  // formatBlock, which only swaps the innermost block: unwrap it.
  const left = blockquoteAtSelection(root);
  if (left) {
    // Moving nodes resets the selection; its end points stay valid nodes.
    const sel = doc.getSelection();
    const ends = sel?.anchorNode && sel.focusNode ? ([sel.anchorNode, sel.anchorOffset, sel.focusNode, sel.focusOffset] as const) : null;
    left.replaceWith(...Array.from(left.childNodes));
    if (sel && ends) sel.setBaseAndExtent(...ends);
  }
  return false;
}
