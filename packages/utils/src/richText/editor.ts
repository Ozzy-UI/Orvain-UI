/**
 * The behaviour of a `contenteditable` rich-text field, shared by the React
 * and Vue `TextAreaWithToolbar` so both behave identically. No `document.execCommand`:
 * formatting is applied to the document model (./model.ts) and the editor
 * re-renders from it, so the output is always the sanitized allow-list.
 *
 * Plain typing inside one paragraph stays native (spell-check, autocorrect,
 * IME); everything that would let the browser invent markup (line breaks,
 * joining paragraphs, deleting across them, paste, drop, its own format
 * commands) goes through the model. Native undo cannot see model edits, so
 * the editor keeps its own history and answers Ctrl/Cmd+Z, Ctrl+Y and
 * Ctrl/Cmd+Shift+Z (plus the browser's Undo / Redo menu items).
 *
 * Quote and indent are paragraph formats: Ctrl/Cmd+] indents, Ctrl/Cmd+[
 * outdents and Ctrl/Cmd+Shift+9 toggles the quote (when `blockShortcuts`
 * allows), and Backspace at the start of an indented or quoted paragraph
 * removes the indent, then the quote, before it joins the paragraph above.
 * Tab is never captured: it keeps moving focus, as in any form field.
 */
import {
  alignRange,
  applyMarkPatch,
  docLength,
  formatOf,
  formatRange,
  fromGlobal,
  indentRange,
  marksAt,
  parseRichText,
  quoteRange,
  readRichTextDom,
  replaceRange,
  richTextDocText,
  richTextValue,
  serializeRichText,
  sliceDoc,
  toGlobal,
  type RichTextAlign,
  type RichTextDoc,
  type RichTextDomItem,
  type RichTextFormat,
  type RichTextMark,
  type RichTextMarkPatch,
  type RichTextStyle,
} from './model';

export interface RichTextEditorOptions {
  /** Fires when the sanitized value changes through editing (not through `setValue`). */
  onChange?: (value: string, text: string) => void;
  /** Fires when the format at the selection changes (drives the toolbar). */
  onFormatChange?: (format: RichTextFormat) => void;
  /** Formatting for text typed before the caret is first moved (e.g. start in bold). */
  defaultMarks?: RichTextMarkPatch | null | undefined;
  /** Whether the quote / indent shortcuts are on (e.g. only while their buttons are shown). */
  blockShortcuts?: () => boolean;
}

export interface RichTextCommandOptions {
  /** Move focus back into the editor afterwards (pointer use of a toolbar button). */
  focus?: boolean;
}

interface Selection2 {
  anchor: number;
  focus: number;
}

interface HistoryEntry {
  html: string;
  selection: Selection2;
}

type EditKind = 'typing' | 'other';

/** Marker on HTML this editor puts on the clipboard: its styles may be kept on paste. */
const CLIPBOARD_MARKER = 'data-orvain-rich-text';
const HISTORY_LIMIT = 100;
const TYPING_GROUP_MS = 1000;

const BACKWARD_DELETES = new Set([
  'deleteContentBackward', 'deleteWordBackward', 'deleteSoftLineBackward', 'deleteHardLineBackward',
]);
const FORWARD_DELETES = new Set([
  'deleteContentForward', 'deleteWordForward', 'deleteSoftLineForward', 'deleteHardLineForward',
]);
/** Native commands that would add markup outside the allow-list. */
const BLOCKED_INPUTS = new Set([
  'insertOrderedList', 'insertUnorderedList', 'insertHorizontalRule', 'insertLink',
  'insertFromPaste', 'insertFromPasteAsQuotation', 'insertFromDrop', 'insertFromYank',
]);
const FORMAT_INPUTS: Record<string, () => [RichTextMark] | ['align', RichTextAlign]> = {
  formatBold: () => ['bold'],
  formatItalic: () => ['italic'],
  formatUnderline: () => ['underline'],
  formatJustifyLeft: () => ['align', 'left'],
  formatJustifyCenter: () => ['align', 'center'],
  formatJustifyRight: () => ['align', 'right'],
};

export class RichTextEditor {
  private doc: RichTextDoc;
  private items: RichTextDomItem<Node>[] = [];
  private value: string;
  private lastSelection: Selection2 | null = null;
  private pending: RichTextMarkPatch | null;
  /** Caret the pending marks belong to; `null` until the caret is first placed. */
  private pendingAt: number | null = null;
  private history: HistoryEntry[] = [];
  private historyIndex = 0;
  private lastEdit: { kind: EditKind; at: number } | null = null;
  private composing = false;
  private compositionStart: number | null = null;
  private dragRange: Selection2 | null = null;
  /** The DOM was re-rendered while focus was elsewhere, so its selection is gone. */
  private selectionStale = false;
  private formatKey = '';
  private readonly cleanup: (() => void)[] = [];

  constructor(
    readonly root: HTMLElement,
    private readonly options: RichTextEditorOptions = {},
  ) {
    const read = readRichTextDom(root);
    this.doc = read.doc;
    this.items = read.items;
    if (root.innerHTML !== serializeRichText(this.doc)) this.render();
    this.value = richTextValue(this.doc);
    this.pending = options.defaultMarks && Object.keys(options.defaultMarks).length ? { ...options.defaultMarks } : null;
    this.history = [{ html: this.value, selection: this.endSelection() }];
    this.formatKey = JSON.stringify(this.getFormat());

    const doc = root.ownerDocument;
    this.listen(root, 'beforeinput', (e) => this.onBeforeInput(e as InputEvent));
    this.listen(root, 'input', (e) => this.onInput(e as InputEvent));
    this.listen(root, 'keydown', (e) => this.onKeyDown(e as KeyboardEvent));
    this.listen(root, 'paste', (e) => this.onPaste(e as ClipboardEvent));
    this.listen(root, 'copy', (e) => this.onCopy(e as ClipboardEvent, false));
    this.listen(root, 'cut', (e) => this.onCopy(e as ClipboardEvent, true));
    this.listen(root, 'dragstart', (e) => this.onDragStart(e as DragEvent));
    this.listen(root, 'dragend', () => (this.dragRange = null));
    this.listen(root, 'drop', (e) => this.onDrop(e as DragEvent));
    this.listen(root, 'compositionstart', () => this.onCompositionStart());
    this.listen(root, 'compositionend', () => this.onCompositionEnd());
    // selectionchange is the real signal; key/mouse/focus cover environments
    // that don't fire it for contenteditable.
    this.listen(doc, 'selectionchange', () => this.onSelectionChange());
    for (const type of ['keyup', 'mouseup']) this.listen(root, type, () => this.onSelectionChange());
    this.listen(root, 'focus', () => this.onFocus());
  }

  destroy() {
    for (const off of this.cleanup.splice(0)) off();
  }

  /* ── Public API ─────────────────────────────────────────────── */

  /** The sanitized HTML value (`''` when empty). */
  getValue(): string {
    return this.value;
  }

  getText(): string {
    return richTextDocText(this.doc);
  }

  getFormat(): RichTextFormat {
    const sel = this.currentSelection();
    if (!sel) {
      const end = docLength(this.doc);
      return formatOf(this.doc, end, end, this.pending);
    }
    const pending = this.pendingApplies(sel) ? this.pending : null;
    return formatOf(this.doc, sel.anchor, sel.focus, pending);
  }

  /** Replaces the content from outside (a controlled value). Does not fire `onChange`. */
  setValue(html: string) {
    if (html === this.value) return;
    const doc = parseRichText(html);
    const value = richTextValue(doc);
    // The same content in another spelling (a plain string, `<b>`): nothing to do.
    if (value === this.value) return;
    const keep = this.currentSelection();
    this.doc = doc;
    this.value = value;
    const end = docLength(this.doc);
    const sel = keep ? { anchor: Math.min(keep.anchor, end), focus: Math.min(keep.focus, end) } : null;
    const focused = this.isFocused();
    this.render(focused ? sel : null);
    if (!focused) this.selectionStale = true;
    this.lastSelection = sel;
    this.history = [{ html: this.value, selection: sel ?? this.endSelection() }];
    this.historyIndex = 0;
    this.lastEdit = null;
    this.emitFormat();
  }

  /** Bold / italic / underline: toggles the selection, or the typing format at a caret. */
  toggleMark(mark: RichTextMark, options: RichTextCommandOptions = {}) {
    const on = this.getFormat()[mark];
    this.applyPatch({ [mark]: !on }, options);
  }

  /** Colour, font family or size for the selection (or the typing format); `null` clears it. */
  applyStyle(style: RichTextStyle, value: string | null, options: RichTextCommandOptions = {}) {
    this.applyPatch({ [style]: value }, options);
  }

  /** Aligns every paragraph the selection touches (the caret's paragraph when collapsed). */
  setAlign(align: RichTextAlign, options: RichTextCommandOptions = {}) {
    const sel = this.currentSelection() ?? this.endSelection();
    this.doc = alignRange(this.doc, sel.anchor, sel.focus, align);
    this.afterModelEdit(sel, 'other', options.focus === true);
  }

  /** Quotes (or unquotes) every paragraph the selection touches. */
  setQuote(on: boolean, options: RichTextCommandOptions = {}) {
    const sel = this.currentSelection() ?? this.endSelection();
    this.doc = quoteRange(this.doc, sel.anchor, sel.focus, on);
    this.afterModelEdit(sel, 'other', options.focus === true);
  }

  /** Sets the indent level (0 = none) of every paragraph the selection touches. */
  setIndent(level: number | ((current: number) => number), options: RichTextCommandOptions = {}) {
    const sel = this.currentSelection() ?? this.endSelection();
    this.doc = indentRange(this.doc, sel.anchor, sel.focus, level);
    this.afterModelEdit(sel, 'other', options.focus === true);
  }

  focus() {
    this.root.focus({ preventScroll: true });
    const sel = this.lastSelection ?? this.endSelection();
    this.restoreSelection(sel);
  }

  undo() {
    this.stepHistory(-1);
  }

  redo() {
    this.stepHistory(1);
  }

  /* ── Commands on the model ──────────────────────────────────── */

  private applyPatch(patch: RichTextMarkPatch, options: RichTextCommandOptions) {
    const live = this.currentSelection();
    const sel = live ?? this.endSelection();
    if (sel.anchor === sel.focus) {
      // At a caret, the change applies to what is typed next.
      this.pending = { ...(this.pendingApplies(sel) ? this.pending : null), ...patch };
      this.pendingAt = live ? sel.anchor : null;
      if (options.focus) this.focusAt(sel);
      this.emitFormat();
      return;
    }
    this.doc = formatRange(this.doc, sel.anchor, sel.focus, (m) => applyMarkPatch(m, patch));
    this.afterModelEdit(sel, 'other', options.focus === true);
  }

  private replace(from: number, to: number, fragment: RichTextDoc, kind: EditKind = 'other') {
    const { doc, caret } = replaceRange(this.doc, from, to, fragment);
    this.doc = doc;
    this.pending = null;
    this.afterModelEdit({ anchor: caret, focus: caret }, kind, false);
  }

  private insertText(sel: Selection2, text: string, kind: EditKind) {
    const start = Math.min(sel.anchor, sel.focus);
    const end = Math.max(sel.anchor, sel.focus);
    // Typing over a selection takes the format of its first character.
    let marks = marksAt(this.doc, start === end ? start : start + 1);
    if (start === end && this.pending && this.pendingApplies(sel)) marks = applyMarkPatch(marks, this.pending);
    this.replace(start, end, [{ align: 'left', runs: [{ text, marks }] }], kind);
  }

  private afterModelEdit(sel: Selection2, kind: EditKind, focus: boolean) {
    const focused = this.isFocused();
    this.render(focused || focus ? sel : null);
    if (focus && !focused) this.focusAt(sel);
    if (!focused && !focus) this.selectionStale = true;
    this.lastSelection = sel;
    this.commit(kind, sel);
  }

  /** Publishes a changed value and records it in the history. */
  private commit(kind: EditKind, sel: Selection2 | null) {
    const value = richTextValue(this.doc);
    if (value !== this.value) {
      this.value = value;
      this.record(kind, sel ?? this.lastSelection ?? this.endSelection());
      this.options.onChange?.(value, this.getText());
    }
    this.emitFormat();
  }

  private record(kind: EditKind, selection: Selection2) {
    const now = Date.now();
    const entry = { html: this.value, selection };
    const group = kind === 'typing' && this.lastEdit?.kind === 'typing' && now - this.lastEdit.at < TYPING_GROUP_MS;
    this.history.length = this.historyIndex + 1;
    if (group && this.historyIndex > 0) this.history[this.historyIndex] = entry;
    else {
      this.history.push(entry);
      if (this.history.length > HISTORY_LIMIT) this.history.shift();
      this.historyIndex = this.history.length - 1;
    }
    this.lastEdit = { kind, at: now };
  }

  private stepHistory(step: 1 | -1) {
    const target = this.historyIndex + step;
    const entry = this.history[target];
    if (!entry) return;
    this.historyIndex = target;
    this.lastEdit = null;
    this.doc = parseRichText(entry.html);
    this.value = richTextValue(this.doc);
    this.pending = null;
    const focused = this.isFocused();
    this.render(focused ? entry.selection : null);
    if (!focused) this.selectionStale = true;
    this.lastSelection = entry.selection;
    this.options.onChange?.(this.value, this.getText());
    this.emitFormat();
  }

  private emitFormat() {
    const format = this.getFormat();
    const key = JSON.stringify(format);
    if (key === this.formatKey) return;
    this.formatKey = key;
    this.options.onFormatChange?.(format);
  }

  /* ── DOM ↔ model ────────────────────────────────────────────── */

  private render(sel: Selection2 | null = null) {
    this.root.innerHTML = serializeRichText(this.doc);
    this.items = readRichTextDom(this.root).items;
    if (sel) this.restoreSelection(sel);
  }

  /** Re-reads the DOM after native editing; rewrites it if the browser left non-canonical markup. */
  private syncFromDom(kind: EditKind) {
    const read = readRichTextDom(this.root);
    this.doc = read.doc;
    this.items = read.items;
    const sel = this.domSelection();
    if (this.root.innerHTML !== serializeRichText(this.doc)) this.render(sel);
    if (sel) this.lastSelection = sel;
    this.commit(kind, sel);
  }

  private isFocused(): boolean {
    const active = this.root.ownerDocument.activeElement;
    return !!active && (active === this.root || this.root.contains(active));
  }

  private endSelection(): Selection2 {
    const end = docLength(this.doc);
    return { anchor: end, focus: end };
  }

  /**
   * The live selection while the editor has focus, else the last one it had
   * (focus on a toolbar button leaves the document selection behind).
   */
  private currentSelection(): Selection2 | null {
    return (this.isFocused() ? this.domSelection() : null) ?? this.lastSelection;
  }

  private domSelection(): Selection2 | null {
    const s = this.root.ownerDocument.getSelection();
    if (!s || s.rangeCount === 0 || !s.anchorNode || !s.focusNode) return null;
    if (!this.root.contains(s.anchorNode) || !this.root.contains(s.focusNode)) return null;
    return {
      anchor: this.globalAt(s.anchorNode, s.anchorOffset),
      focus: this.globalAt(s.focusNode, s.focusOffset),
    };
  }

  private globalAt(node: Node, offset: number): number {
    const pos = this.posAt(node, offset);
    return toGlobal(this.doc, pos);
  }

  private posAt(node: Node, offset: number): { block: number; offset: number } {
    if (node.nodeType === 3) {
      const it = this.items.find((i) => i.node === node);
      if (it) return { block: it.block, offset: it.start + Math.min(offset, it.length) };
      const parent = node.parentNode;
      if (!parent) return { block: 0, offset: 0 };
      return this.posAt(parent, Array.prototype.indexOf.call(parent.childNodes, node) + (offset > 0 ? 1 : 0));
    }
    const child = node.childNodes[offset];
    if (child) {
      for (const it of this.items) {
        if (
          it.node === child ||
          child.contains(it.node) ||
          child.compareDocumentPosition(it.node) & Node.DOCUMENT_POSITION_FOLLOWING
        )
          return { block: it.block, offset: it.start };
      }
      return fromGlobal(this.doc, docLength(this.doc));
    }
    for (let i = this.items.length - 1; i >= 0; i--) {
      const it = this.items[i]!;
      if (
        it.node === node ||
        node.contains(it.node) ||
        it.node.compareDocumentPosition(node) & Node.DOCUMENT_POSITION_FOLLOWING
      )
        return { block: it.block, offset: it.start + it.length };
    }
    return { block: 0, offset: 0 };
  }

  /** A DOM point for a model position; at a format boundary it stays with the text before it. */
  private domPoint(g: number): [Node, number] {
    const pos = fromGlobal(this.doc, g);
    const inBlock = this.items.filter((i) => i.block === pos.block);
    const text = inBlock.filter((i) => i.kind === 'text');
    const within = text.find((i) => i.start < pos.offset && pos.offset <= i.start + i.length);
    if (within) return [within.node, pos.offset - within.start];
    const startsHere = text.find((i) => i.start === pos.offset);
    if (startsHere) return [startsHere.node, 0];
    const breakHere = inBlock.find((i) => (i.kind === 'br' || i.kind === 'placeholder') && i.start === pos.offset);
    const after = inBlock.find((i) => i.kind === 'br' && i.start + 1 === pos.offset);
    const target = breakHere ?? after;
    if (target?.node.parentNode) {
      const parent = target.node.parentNode;
      const index = Array.prototype.indexOf.call(parent.childNodes, target.node) as number;
      return [parent, breakHere ? index : index + 1];
    }
    const block = inBlock.find((i) => i.kind === 'block');
    return block ? [block.node, 0] : [this.root, 0];
  }

  private restoreSelection(sel: Selection2) {
    const s = this.root.ownerDocument.getSelection();
    if (!s) return;
    const [an, ao] = this.domPoint(sel.anchor);
    const [fn, fo] = this.domPoint(sel.focus);
    s.setBaseAndExtent(an, ao, fn, fo);
  }

  private focusAt(sel: Selection2) {
    this.root.focus({ preventScroll: true });
    this.restoreSelection(sel);
  }

  private pendingApplies(sel: Selection2): boolean {
    return !!this.pending && sel.anchor === sel.focus && (this.pendingAt === null || this.pendingAt === sel.anchor);
  }

  /* ── Events ─────────────────────────────────────────────────── */

  private listen(target: EventTarget, type: string, handler: (e: Event) => void) {
    target.addEventListener(type, handler);
    this.cleanup.push(() => target.removeEventListener(type, handler));
  }

  private onFocus() {
    if (this.selectionStale && this.lastSelection) this.restoreSelection(this.lastSelection);
    this.selectionStale = false;
    this.onSelectionChange();
  }

  private onSelectionChange() {
    if (!this.isFocused()) return;
    const sel = this.domSelection();
    if (!sel) return;
    this.lastSelection = sel;
    if (this.pending) {
      if (sel.anchor !== sel.focus) this.pending = null;
      else if (this.pendingAt === null) this.pendingAt = sel.anchor;
      else if (this.pendingAt !== sel.anchor) this.pending = null;
    }
    this.emitFormat();
  }

  private onKeyDown(e: KeyboardEvent) {
    if (!(e.ctrlKey || e.metaKey) || e.altKey || e.isComposing) return;
    const key = e.key.toLowerCase();
    const mark = ({ b: 'bold', i: 'italic', u: 'underline' } as const)[key as 'b' | 'i' | 'u'];
    if (mark && !e.shiftKey) {
      e.preventDefault();
      this.toggleMark(mark);
    } else if (key === 'z') {
      e.preventDefault();
      if (e.shiftKey) this.redo();
      else this.undo();
    } else if (key === 'y' && e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      this.redo();
    } else if (this.options.blockShortcuts?.()) {
      // Matched on the physical key too, so they work on layouts where ] / [ / ( need AltGr or Shift.
      if (!e.shiftKey && (key === ']' || e.code === 'BracketRight')) {
        e.preventDefault();
        this.setIndent((n) => n + 1);
      } else if (!e.shiftKey && (key === '[' || e.code === 'BracketLeft')) {
        e.preventDefault();
        this.setIndent((n) => n - 1);
      } else if (e.shiftKey && (key === '9' || key === '(' || e.code === 'Digit9')) {
        e.preventDefault();
        this.setQuote(!this.getFormat().quote);
      }
    }
  }

  private onBeforeInput(e: InputEvent) {
    const type = e.inputType;
    if (type === 'historyUndo' || type === 'historyRedo') {
      e.preventDefault();
      if (type === 'historyUndo') this.undo();
      else this.redo();
      return;
    }
    if (type.startsWith('format')) {
      e.preventDefault();
      const command = FORMAT_INPUTS[type]?.();
      if (command?.[0] === 'align') this.setAlign(command[1]);
      else if (command) this.toggleMark(command[0]);
      return;
    }
    if (BLOCKED_INPUTS.has(type)) {
      e.preventDefault();
      return;
    }
    if (this.composing || type === 'insertCompositionText') return;
    const sel = this.domSelection();
    if (!sel) return;
    const start = Math.min(sel.anchor, sel.focus);
    const end = Math.max(sel.anchor, sel.focus);
    const a = fromGlobal(this.doc, start);
    const b = fromGlobal(this.doc, end);
    const acrossBlocks = a.block !== b.block;

    if (type === 'insertParagraph') {
      e.preventDefault();
      this.replace(start, end, [{ align: 'left', runs: [] }, { align: 'left', runs: [] }]);
    } else if (type === 'insertLineBreak') {
      e.preventDefault();
      this.insertText(sel, '\n', 'other');
    } else if (type === 'insertText' || type === 'insertReplacementText') {
      const typed = e.data ?? e.dataTransfer?.getData('text/plain') ?? '';
      if (acrossBlocks || (start === end && this.pendingApplies(sel))) {
        e.preventDefault();
        if (typed) this.insertText(sel, typed, 'typing');
      }
    } else if (BACKWARD_DELETES.has(type) || FORWARD_DELETES.has(type) || type.startsWith('delete')) {
      if (start !== end) {
        if (acrossBlocks) {
          e.preventDefault();
          this.replace(start, end, []);
        }
        return;
      }
      // Joining two paragraphs: browsers copy computed styles into the result.
      const len = this.doc[a.block] ? this.doc[a.block]!.runs.reduce((n, r) => n + r.text.length, 0) : 0;
      if (BACKWARD_DELETES.has(type) && a.offset === 0) {
        e.preventDefault();
        const block = this.doc[a.block];
        // An indent, then a quote, goes before the paragraph joins the one above.
        if (block?.indent) this.setIndent((n) => n - 1);
        else if (block?.quote) this.setQuote(false);
        else if (a.block > 0) this.replace(start - 1, start, []);
      } else if (FORWARD_DELETES.has(type) && a.offset === len) {
        e.preventDefault();
        if (a.block < this.doc.length - 1) this.replace(start, start + 1, []);
      }
    }
  }

  private onInput(e: InputEvent) {
    if (this.composing || e.isComposing) return;
    this.syncFromDom(e.inputType?.startsWith('insert') || e.inputType?.startsWith('delete') ? 'typing' : 'other');
  }

  private onCompositionStart() {
    this.composing = true;
    const sel = this.domSelection();
    this.compositionStart = sel ? Math.min(sel.anchor, sel.focus) : null;
  }

  private onCompositionEnd() {
    this.composing = false;
    const pending = this.pending;
    const start = this.compositionStart;
    this.compositionStart = null;
    this.syncFromDom('typing');
    // Composed text can't be intercepted before it lands; format it afterwards.
    const sel = this.domSelection();
    if (pending && start !== null && sel && sel.focus > start && (this.pendingAt === null || this.pendingAt === start)) {
      this.doc = formatRange(this.doc, start, sel.focus, (m) => applyMarkPatch(m, pending));
      this.pending = null;
      this.afterModelEdit(sel, 'typing', false);
    }
  }

  private fragmentFrom(data: DataTransfer | null, at: number): RichTextDoc | null {
    if (!data) return null;
    const html = data.getData('text/html');
    if (html) return parseRichText(html, { foreign: !html.includes(CLIPBOARD_MARKER) });
    const text = data.getData('text/plain');
    if (!text) return null;
    // Plain text takes the format at the caret, as typing does.
    return [{ align: 'left', runs: [{ text: text.replace(/\r\n?/g, '\n'), marks: marksAt(this.doc, at) }] }];
  }

  private onPaste(e: ClipboardEvent) {
    e.preventDefault();
    const sel = this.domSelection() ?? this.lastSelection ?? this.endSelection();
    const start = Math.min(sel.anchor, sel.focus);
    const fragment = this.fragmentFrom(e.clipboardData, start);
    if (fragment) this.replace(start, Math.max(sel.anchor, sel.focus), fragment);
  }

  private writeClipboard(data: DataTransfer, sel: Selection2) {
    const fragment = sliceDoc(this.doc, sel.anchor, sel.focus);
    data.setData('text/plain', richTextDocText(fragment));
    data.setData('text/html', `<div ${CLIPBOARD_MARKER}="">${serializeRichText(fragment)}</div>`);
  }

  private onCopy(e: ClipboardEvent, cut: boolean) {
    const sel = this.domSelection();
    if (!sel || sel.anchor === sel.focus || !e.clipboardData) return;
    e.preventDefault();
    this.writeClipboard(e.clipboardData, sel);
    if (cut) this.replace(Math.min(sel.anchor, sel.focus), Math.max(sel.anchor, sel.focus), []);
  }

  private onDragStart(e: DragEvent) {
    const sel = this.domSelection();
    if (!sel || sel.anchor === sel.focus || !e.dataTransfer) return;
    this.dragRange = { anchor: Math.min(sel.anchor, sel.focus), focus: Math.max(sel.anchor, sel.focus) };
    this.writeClipboard(e.dataTransfer, sel);
  }

  private onDrop(e: DragEvent) {
    e.preventDefault();
    const doc = this.root.ownerDocument as Document & {
      caretPositionFromPoint?: (x: number, y: number) => { offsetNode: Node; offset: number } | null;
      caretRangeFromPoint?: (x: number, y: number) => Range | null;
    };
    let target: number | null = null;
    const point = doc.caretPositionFromPoint?.(e.clientX, e.clientY);
    const range = point ? null : doc.caretRangeFromPoint?.(e.clientX, e.clientY);
    const node = point?.offsetNode ?? range?.startContainer;
    if (node && this.root.contains(node)) target = this.globalAt(node, point?.offset ?? range?.startOffset ?? 0);
    target ??= this.currentSelection()?.focus ?? docLength(this.doc);
    const fragment = this.fragmentFrom(e.dataTransfer, target);
    const moved = this.dragRange;
    this.dragRange = null;
    if (!fragment) return;
    if (moved) {
      // Moving text inside the editor: take it out first, then insert.
      if (target >= moved.anchor && target <= moved.focus) return;
      this.doc = replaceRange(this.doc, moved.anchor, moved.focus, []).doc;
      if (target > moved.focus) target -= moved.focus - moved.anchor;
    }
    this.root.focus({ preventScroll: true });
    this.replace(target, target, fragment);
  }
}
