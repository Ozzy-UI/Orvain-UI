/**
 * The snippet review model (Snippet code blocks), shared by the React and Vue
 * components: the rows a snippet shows (a plain file, or a diff with added and
 * removed lines), which of them are visible in the Code / Diff view and under
 * the fold, keyboard steps through the visible rows, range labels ("L4–5"),
 * the text Copy and Copy lines write, and the immutable updates a review
 * thread goes through (reply, resolve, delete, mark as unread).
 *
 * Row indexes count every row, removed ones included, so a comment keeps its
 * anchor when the view switches between Code and Diff.
 */

/** A diff row: kept, added or removed. */
export type SnippetLineKind = 'context' | 'added' | 'removed';

/** One line of a diff, as passed to the block. */
export interface SnippetDiffLine {
  kind: SnippetLineKind;
  text: string;
}

/** One rendered row. Removed rows have no line number. */
export interface SnippetRow {
  index: number;
  text: string;
  kind: SnippetLineKind;
  /** The line's number in the new file; `null` for a removed row. */
  number: number | null;
}

/** The two views of a snippet with a diff. */
export type SnippetView = 'code' | 'diff';

/** A reply in a comment's one level of replies. */
export interface SnippetCommentReply {
  id: string;
  /** Id of the person who wrote it. */
  authorId: string;
  /** As shown, e.g. "12 min ago". */
  time: string;
  /** HTML, cleaned to the editor allow-list (mentions and inline code kept). */
  html: string;
}

/** A comment pinned to a range of rows. */
export interface SnippetComment {
  id: string;
  /** First row of the range (row index, removed rows counted). */
  start: number;
  /** Last row of the range (inclusive). */
  end: number;
  authorId: string;
  time: string;
  html: string;
  /** Shows the blue unread dot after the time until the card is hovered or focused. */
  unread?: boolean;
  /** Folds the comment to one faint line, "Resolved by Jon · Show". */
  resolved?: boolean;
  /** Id of the person who resolved it. */
  resolvedBy?: string;
  replies?: SnippetCommentReply[];
}

/** The rows of a snippet: the diff when there is one, otherwise the code's lines. */
export function snippetRows(code: string, diff?: ReadonlyArray<SnippetDiffLine> | null, startLineNumber = 1): SnippetRow[] {
  const source: SnippetDiffLine[] = diff && diff.length ? [...diff] : code.split('\n').map((text) => ({ kind: 'context', text }));
  let n = startLineNumber - 1;
  return source.map((line, index) => ({
    index,
    text: line.text,
    kind: line.kind,
    number: line.kind === 'removed' ? null : ++n,
  }));
}

/** Added and removed counts, for the "+3 −3" beside the file name. */
export function snippetDiffStats(rows: ReadonlyArray<SnippetRow>): { added: number; removed: number } {
  let added = 0;
  let removed = 0;
  for (const r of rows) {
    if (r.kind === 'added') added++;
    else if (r.kind === 'removed') removed++;
  }
  return { added, removed };
}

/**
 * Whether the snippet folds: more than `foldAfter + 5` rows, so the fold
 * always hides enough to be worth a button. `foldAfter` 0 never folds.
 */
export function snippetFolds(rowCount: number, foldAfter: number): boolean {
  return foldAfter > 0 && rowCount > foldAfter + 5;
}

/** Whether a row shows: removed rows only in the Diff view, rows past the fold only once it is open. */
export function snippetRowVisible(row: SnippetRow, view: SnippetView, foldedFrom: number | null): boolean {
  if (row.kind === 'removed' && view !== 'diff') return false;
  if (foldedFrom != null && row.index >= foldedFrom) return false;
  return true;
}

/** The next visible row from `from` in direction `delta`, or `from` itself at either end. */
export function snippetStep(rows: ReadonlyArray<SnippetRow>, from: number, delta: 1 | -1, visible: (row: SnippetRow) => boolean): number {
  let i = from;
  do {
    i += delta;
  } while (i >= 0 && i < rows.length && !visible(rows[i]!));
  return i >= 0 && i < rows.length ? i : from;
}

/** The first visible row (for focus when the focused row disappears). */
export function snippetFirstVisible(rows: ReadonlyArray<SnippetRow>, visible: (row: SnippetRow) => boolean): number {
  const i = rows.findIndex(visible);
  return i < 0 ? 0 : i;
}

/** The visible rows of a range. */
export function snippetRangeRows(
  rows: ReadonlyArray<SnippetRow>,
  start: number,
  end: number,
  visible: (row: SnippetRow) => boolean = () => true,
): SnippetRow[] {
  return rows.slice(Math.max(0, start), end + 1).filter(visible);
}

/**
 * The line numbers a range covers: the first and last numbered row in it.
 * `null` for a range of removed rows only.
 */
export function snippetRangeNumbers(rows: ReadonlyArray<SnippetRow>, start: number, end: number): { from: number; to: number } | null {
  const nums = rows
    .slice(Math.max(0, start), end + 1)
    .map((r) => r.number)
    .filter((n): n is number => n != null);
  if (!nums.length) return null;
  return { from: nums[0]!, to: nums[nums.length - 1]! };
}

/** The short chip label: "L4", "L4–5", or "L−" for removed rows only. */
export function snippetShortLabel(rows: ReadonlyArray<SnippetRow>, start: number, end: number): string {
  const r = snippetRangeNumbers(rows, start, end);
  if (!r) return 'L−';
  return r.from === r.to ? `L${r.from}` : `L${r.from}–${r.to}`;
}

/** The text of a range's visible rows, as Copy lines writes it. */
export function snippetRangeText(
  rows: ReadonlyArray<SnippetRow>,
  start: number,
  end: number,
  visible: (row: SnippetRow) => boolean = () => true,
): string {
  return snippetRangeRows(rows, start, end, visible)
    .map((r) => r.text)
    .join('\n');
}

/** The file as it stands (removed rows left out): what Copy writes. */
export function snippetFileText(rows: ReadonlyArray<SnippetRow>): string {
  return rows
    .filter((r) => r.kind !== 'removed')
    .map((r) => r.text)
    .join('\n');
}

/** A link to a comment's lines: "#SaveBar.tsx:L4-5" (ASCII hyphen, safe in a URL). */
export function snippetCommentLink(fileName: string | undefined, rows: ReadonlyArray<SnippetRow>, comment: Pick<SnippetComment, 'start' | 'end'>): string {
  const label = snippetShortLabel(rows, comment.start, comment.end).replace('–', '-');
  return `#${fileName ? `${fileName}:` : ''}${label}`;
}

/** A range from an anchor row to the focused one, in order. */
export function snippetRange(anchor: number, focus: number): [number, number] {
  return [Math.min(anchor, focus), Math.max(anchor, focus)];
}

/** Comments in the order the cards stack: by last row, then as given. */
export function snippetCommentOrder<C extends Pick<SnippetComment, 'end'>>(comments: ReadonlyArray<C>): C[] {
  return comments
    .map((c, i) => [c, i] as const)
    .sort((a, b) => a[0].end - b[0].end || a[1] - b[1])
    .map(([c]) => c);
}

/* ── Immutable thread updates ── */

const update = (comments: ReadonlyArray<SnippetComment>, id: string, fn: (c: SnippetComment) => SnippetComment) =>
  comments.map((c) => (c.id === id ? fn(c) : c));

/** Resolves (or reopens) a comment. */
export function snippetResolve(comments: ReadonlyArray<SnippetComment>, id: string, resolved: boolean, by?: string): SnippetComment[] {
  return update(comments, id, (c) => {
    const next: SnippetComment = { ...c, resolved };
    if (resolved && by) next.resolvedBy = by;
    if (!resolved) delete next.resolvedBy;
    return next;
  });
}

/** Adds a reply to a comment. */
export function snippetAddReply(comments: ReadonlyArray<SnippetComment>, id: string, reply: SnippetCommentReply): SnippetComment[] {
  return update(comments, id, (c) => ({ ...c, replies: [...(c.replies ?? []), reply] }));
}

/** Marks a comment read or unread. */
export function snippetSetUnread(comments: ReadonlyArray<SnippetComment>, id: string, unread: boolean): SnippetComment[] {
  return update(comments, id, (c) => ({ ...c, unread }));
}

/** Removes a comment. */
export function snippetRemove(comments: ReadonlyArray<SnippetComment>, id: string): SnippetComment[] {
  return comments.filter((c) => c.id !== id);
}

/** A reply typed in the compact reply box: plain text, `code` in backticks becomes inline code. */
export function snippetReplyHtml(text: string): string {
  const esc = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return esc.replace(/`([^`]+)`/g, '<code>$1</code>');
}
