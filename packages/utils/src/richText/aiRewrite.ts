/**
 * The rewrite engine shared by the AI rewrite blocks (Rewrite selection,
 * Rewrite toolbar, Inline rewrite) in React and Vue: the document's
 * paragraphs and the selected words, the steps of a rewrite (tools → ask →
 * working → result → replaced, with restore), the run against the consumer's
 * `rewrite` function (a string, a promise or a stream of chunks, stopped with
 * an AbortSignal), and the word diff the "Changes" switch shows. The views
 * only draw a snapshot and call the controller's methods.
 */

/** What to do with the selected words. */
export type RewriteActionKind = 'improve' | 'shorten' | 'fix' | 'longer' | 'explain' | 'translate' | 'tone' | 'custom';

/** One request: its kind and, for `translate` / `tone` / `custom`, the language code, the tone key or the instruction. */
export interface RewriteAction {
  kind: RewriteActionKind;
  value?: string;
}

/** The selected words: `start`–`end` (characters) of one paragraph. */
export interface RewriteSelection {
  paragraph: number;
  start: number;
  end: number;
}

/** What the consumer's `rewrite` function gets. */
export interface RewriteRequest {
  /** The selected words. */
  text: string;
  action: RewriteAction;
  /** 0 for the first run of this action on these words, then 1, 2… (Try again). */
  attempt: number;
  /** Aborted when the reader presses Stop (or Escape). */
  signal: AbortSignal;
}

/** The new text, all at once (string or promise) or streamed as chunks (each one appended). */
export type RewriteResponse = string | Promise<string> | AsyncIterable<string>;

/** Writes the new text for a request (your model call). */
export type RewriteHandler = (request: RewriteRequest) => RewriteResponse;

/** A finished rewrite, shown before it replaces anything. */
export interface RewriteResult {
  action: RewriteAction;
  text: string;
  /** An explanation: shown, never put into the text. */
  explain: boolean;
  /** The result's language (a translation). */
  lang: string | null;
}

/** Fired when a result replaces the selection. */
export interface RewriteReplaceDetail {
  /** The words that were selected. */
  from: string;
  /** The words that replaced them. */
  to: string;
  action: RewriteAction;
  paragraphs: string[];
}

export type RewritePhase = 'closed' | 'tools' | 'ask' | 'working' | 'result' | 'done';

/** Everything a view draws. */
export interface RewriteSnapshot {
  phase: RewritePhase;
  paragraphs: readonly string[];
  selection: RewriteSelection;
  /** The selected words. */
  text: string;
  /** The selected words' language after a translation replaced them. */
  lang: string | null;
  /** The request being written (or last written). */
  action: RewriteAction | null;
  /** The result on show (kept while Try again runs, so Stop goes back to it). */
  result: RewriteResult | null;
  /** Counts results, so a view can fade new words in once per result. */
  resultId: number;
  /** The text written so far while working (streamed, or typed out word by word when `typeOut` is on). */
  stream: string;
  /** "Changes": the result drawn as tracked changes against the selection. */
  changes: boolean;
  /** A result replaced the selection and the original can be restored. */
  replaced: boolean;
}

/** A message for the live region: an i18n key and its values. */
export interface RewriteAnnouncement {
  key: RewriteMessageKey;
  values?: Record<string, string | number>;
}

export type RewriteMessageKey =
  | 'general.aiRewrite.working'
  | 'general.aiRewrite.ready'
  | 'general.aiRewrite.explained'
  | 'general.aiRewrite.stopped'
  | 'general.aiRewrite.discarded'
  | 'general.aiRewrite.replacedNote'
  | 'general.aiRewrite.restored'
  | 'general.aiRewrite.failed';

export interface RewriteControllerOptions {
  paragraphs: readonly string[];
  selection: RewriteSelection;
  /** Show the tools from the start (the selection is already made). Default true. */
  open?: boolean;
  rewrite?: RewriteHandler | undefined;
  /** Type a whole (non-streamed) result out word by word into `stream` before it shows (Inline rewrite). */
  typeOut?: boolean;
  /** A beat before the typing starts, while the wave runs over the words (ms). Default 0. */
  typeOutDelay?: number;
  /** Time per word when typing out (ms). Default 52. */
  typeOutStep?: number;
  /** Reduced motion: no typing out, results show at once. */
  reducedMotion?: () => boolean;
  onAnnounce?: (message: RewriteAnnouncement) => void;
  onParagraphsChange?: (paragraphs: string[]) => void;
  onSelectionChange?: (selection: RewriteSelection) => void;
  onReplace?: (detail: RewriteReplaceDetail) => void;
}

/* ── words ── */

/** The words of a text (runs of non-space). */
export function rewriteWords(text: string): string[] {
  return text.trim() ? text.trim().split(/\s+/) : [];
}

/** How many words a text has. */
export function rewriteWordCount(text: string): number {
  return rewriteWords(text).length;
}

/** One word of a diff: kept, taken out or put in. */
export interface RewriteDiffPart {
  type: 'same' | 'removed' | 'added';
  word: string;
}

const norm = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

/** Word diff (longest common subsequence on words, ignoring case and punctuation) from `a` to `b`. */
export function rewriteDiff(a: string, b: string): RewriteDiffPart[] {
  const A = rewriteWords(a);
  const B = rewriteWords(b);
  const n = A.length;
  const m = B.length;
  const d = Array.from({ length: n + 1 }, () => new Int32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      const same = norm(A[i]!) !== '' && norm(A[i]!) === norm(B[j]!);
      d[i]![j] = same ? d[i + 1]![j + 1]! + 1 : Math.max(d[i + 1]![j]!, d[i]![j + 1]!);
    }
  }
  const out: RewriteDiffPart[] = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (norm(A[i]!) !== '' && norm(A[i]!) === norm(B[j]!)) {
      out.push({ type: 'same', word: B[j]! });
      i++;
      j++;
    } else if (d[i + 1]![j]! >= d[i]![j + 1]!) out.push({ type: 'removed', word: A[i++]! });
    else out.push({ type: 'added', word: B[j++]! });
  }
  while (i < n) out.push({ type: 'removed', word: A[i++]! });
  while (j < m) out.push({ type: 'added', word: B[j++]! });
  return out;
}

/* ── selection ── */

/** The selected words of the paragraphs. */
function rewriteSelectedText(paragraphs: readonly string[], selection: RewriteSelection): string {
  return (paragraphs[selection.paragraph] ?? '').slice(selection.start, selection.end);
}

/** A selection kept inside its paragraph (and inside the document). */
function clampRewriteSelection(paragraphs: readonly string[], selection: RewriteSelection): RewriteSelection {
  const p = Math.max(0, Math.min(selection.paragraph, paragraphs.length - 1));
  const len = (paragraphs[p] ?? '').length;
  const start = Math.max(0, Math.min(selection.start, len));
  return { paragraph: p, start, end: Math.max(start, Math.min(selection.end, len)) };
}

/** The selection's text replaced by `text`; the new selection covers the new words. */
export function replaceRewriteSelection(
  paragraphs: readonly string[],
  selection: RewriteSelection,
  text: string,
): { paragraphs: string[]; selection: RewriteSelection } {
  const next = [...paragraphs];
  const para = next[selection.paragraph] ?? '';
  next[selection.paragraph] = para.slice(0, selection.start) + text + para.slice(selection.end);
  return { paragraphs: next, selection: { ...selection, end: selection.start + text.length } };
}

function offsetIn(el: HTMLElement, node: Node, offset: number): number {
  const range = el.ownerDocument.createRange();
  range.setStart(el, 0);
  range.setEnd(node, offset);
  return range.toString().length;
}

/**
 * The selection a reader made with the pointer inside one of the paragraph
 * elements (text only, trimmed of spaces), or null when it is empty or spans
 * paragraphs. The elements' text must be the paragraphs' text.
 */
export function rewriteSelectionFromRange(paragraphEls: readonly HTMLElement[], range: Range): RewriteSelection | null {
  if (range.collapsed) return null;
  const index = paragraphEls.findIndex((el) => el.contains(range.startContainer) && el.contains(range.endContainer));
  if (index < 0) return null;
  const el = paragraphEls[index]!;
  const text = el.textContent ?? '';
  let start = offsetIn(el, range.startContainer, range.startOffset);
  let end = offsetIn(el, range.endContainer, range.endOffset);
  while (start < end && /\s/.test(text[start]!)) start++;
  while (end > start && /\s/.test(text[end - 1]!)) end--;
  if (end - start < 2) return null;
  return { paragraph: index, start, end };
}

/* ── the run ── */

const isIterable = (v: unknown): v is AsyncIterable<string> =>
  v != null && typeof (v as AsyncIterable<string>)[Symbol.asyncIterator] === 'function';

/**
 * Reads a response to its end: a string or a promise as is, a stream chunk by
 * chunk (`onText` gets the text so far after each one). Rejects with an
 * AbortError when `signal` aborts first.
 */
export async function readRewriteResponse(
  response: RewriteResponse,
  onText?: (text: string) => void,
  signal?: AbortSignal,
): Promise<{ text: string; streamed: boolean }> {
  const aborted = () => {
    if (signal?.aborted) throw new DOMException('Stopped', 'AbortError');
  };
  if (isIterable(response)) {
    let text = '';
    for await (const chunk of response) {
      aborted();
      text += chunk;
      onText?.(text);
    }
    aborted();
    return { text, streamed: true };
  }
  const text = await response;
  aborted();
  return { text, streamed: false };
}

const actionKey = (a: RewriteAction) => `${a.kind}:${a.value ?? ''}`;

/** The languages Translate offers by default (codes; labels come from the i18n strings). */
export const REWRITE_LANGUAGES = ['fr', 'de', 'es', 'it'] as const;
/** The tones Change tone offers by default. */
export const REWRITE_TONES = ['friendly', 'confident', 'formal'] as const;

type Listener = (snapshot: RewriteSnapshot) => void;

/**
 * The state machine of one rewrite block. Subscribe for snapshots; call the
 * methods from the view's buttons and keys.
 */
export class RewriteController {
  private s: RewriteSnapshot;
  private opts: RewriteControllerOptions;
  private listeners = new Set<Listener>();
  private abort: AbortController | null = null;
  private timers: ReturnType<typeof setTimeout>[] = [];
  private from: 'tools' | 'result' = 'tools';
  private attempts = new Map<string, number>();
  private original: { paragraphs: readonly string[]; selection: RewriteSelection; lang: string | null } | null = null;

  constructor(options: RewriteControllerOptions) {
    this.opts = options;
    const selection = clampRewriteSelection(options.paragraphs, options.selection);
    this.s = {
      phase: options.open === false ? 'closed' : 'tools',
      paragraphs: options.paragraphs,
      selection,
      text: rewriteSelectedText(options.paragraphs, selection),
      lang: null,
      action: null,
      result: null,
      resultId: 0,
      stream: '',
      changes: false,
      replaced: false,
    };
  }

  get snapshot(): RewriteSnapshot {
    return this.s;
  }

  subscribe(fn: Listener): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  /** Updates the handler and callbacks (they may change between renders). */
  setOptions(options: Partial<RewriteControllerOptions>) {
    this.opts = { ...this.opts, ...options };
  }

  private set(patch: Partial<RewriteSnapshot>) {
    const next = { ...this.s, ...patch };
    if (patch.paragraphs || patch.selection) next.text = rewriteSelectedText(next.paragraphs, next.selection);
    this.s = next;
    this.listeners.forEach((fn) => fn(next));
  }

  private say(key: RewriteMessageKey, values?: Record<string, string | number>) {
    this.opts.onAnnounce?.(values ? { key, values } : { key });
  }

  private halt() {
    this.timers.forEach(clearTimeout);
    this.timers = [];
    this.abort?.abort();
    this.abort = null;
  }

  private later(fn: () => void, ms: number) {
    this.timers.push(setTimeout(fn, ms));
  }

  /** The document changed from outside (a controlled value): keep the selection inside it. */
  setParagraphs(paragraphs: readonly string[]) {
    if (paragraphs === this.s.paragraphs || paragraphs.join('\n') === this.s.paragraphs.join('\n')) return;
    this.halt();
    this.original = null;
    this.set({
      paragraphs,
      selection: clampRewriteSelection(paragraphs, this.s.selection),
      result: null,
      stream: '',
      replaced: false,
      phase: this.s.phase === 'working' || this.s.phase === 'result' ? 'tools' : this.s.phase,
    });
  }

  /** A new selection (made with the pointer): the tools come to it. */
  select(selection: RewriteSelection) {
    if (this.s.phase === 'working' || this.s.phase === 'result') return;
    const next = clampRewriteSelection(this.s.paragraphs, selection);
    this.original = null;
    this.attempts.clear();
    this.set({ selection: next, lang: null, replaced: false, result: null, phase: 'tools' });
    this.opts.onSelectionChange?.(next);
  }

  open() {
    if (this.s.phase === 'closed') this.set({ phase: 'tools' });
  }

  ask() {
    if (this.s.phase === 'working' || this.s.phase === 'result') return;
    this.set({ phase: 'ask' });
  }

  /** Back from the instruction field to the tools. */
  tools() {
    if (this.s.phase === 'ask' || this.s.phase === 'done') this.set({ phase: 'tools' });
  }

  close() {
    if (this.s.phase === 'working') this.halt();
    this.set({ phase: 'closed', result: null, stream: '' });
  }

  run(action: RewriteAction) {
    if (action.kind === 'custom' && !action.value?.trim()) return;
    const key = actionKey(action);
    const attempt = this.attempts.has(key) ? this.attempts.get(key)! + 1 : 0;
    this.attempts.set(key, attempt);
    this.halt();
    this.from = this.s.phase === 'result' && this.s.result ? 'result' : 'tools';
    const abort = new AbortController();
    this.abort = abort;
    const text = this.s.text;
    this.set({ phase: 'working', action, stream: '' });
    this.say('general.aiRewrite.working', { kind: action.kind });

    const reduced = this.opts.reducedMotion?.() ?? false;
    const finish = (out: string) => {
      if (abort.signal.aborted) return;
      this.abort = null;
      const explain = action.kind === 'explain';
      const lang = action.kind === 'translate' ? (action.value ?? null) : null;
      this.set({
        phase: 'result',
        result: { action, text: out.trim(), explain, lang },
        resultId: this.s.resultId + 1,
        stream: '',
        changes: explain || lang ? false : this.s.changes,
      });
      if (explain) this.say('general.aiRewrite.explained', { text: out.trim() });
      else this.say('general.aiRewrite.ready', { count: rewriteWordCount(out) });
    };
    const fail = (error: unknown) => {
      if (abort.signal.aborted || (error as { name?: string })?.name === 'AbortError') return;
      this.abort = null;
      this.set({ phase: this.from === 'result' && this.s.result ? 'result' : 'tools', stream: '' });
      this.say('general.aiRewrite.failed');
    };

    let response: RewriteResponse;
    try {
      response = this.opts.rewrite ? this.opts.rewrite({ text, action, attempt, signal: abort.signal }) : text;
    } catch (error) {
      fail(error);
      return;
    }
    const typeOut = this.opts.typeOut && !reduced;
    readRewriteResponse(response, (partial) => this.set({ stream: partial }), abort.signal).then(({ text: out, streamed }) => {
      if (abort.signal.aborted) return;
      if (!typeOut || streamed || action.kind === 'explain') {
        if (streamed && typeOut) this.later(() => finish(out), 360);
        else finish(out);
        return;
      }
      // Type a whole result out word by word: a beat of the wave first.
      const words = rewriteWords(out);
      const step = this.opts.typeOutStep ?? 52;
      let k = 0;
      const tick = () => {
        if (abort.signal.aborted) return;
        k += 1;
        this.set({ stream: words.slice(0, k).join(' ') });
        if (k < words.length) this.later(tick, step);
        else this.later(() => finish(out), 360);
      };
      this.later(tick, this.opts.typeOutDelay ?? 0);
    }, fail);
  }

  /** Stop: nothing changes; back to the tools, or to the result Try again started from. */
  stop() {
    if (this.s.phase !== 'working') return;
    this.halt();
    this.set({ phase: this.from === 'result' && this.s.result ? 'result' : 'tools', stream: '' });
    this.say('general.aiRewrite.stopped');
  }

  again() {
    const r = this.s.result;
    if (r && this.s.phase === 'result') this.run(r.action);
  }

  discard() {
    if (this.s.phase !== 'result') return;
    this.set({ phase: 'tools', result: null });
    this.say('general.aiRewrite.discarded');
  }

  replace() {
    const r = this.s.result;
    if (this.s.phase !== 'result' || !r || r.explain) return;
    const from = this.s.text;
    if (!this.original) this.original = { paragraphs: this.s.paragraphs, selection: this.s.selection, lang: this.s.lang };
    const next = replaceRewriteSelection(this.s.paragraphs, this.s.selection, r.text);
    this.set({ ...next, lang: r.lang, replaced: true, result: null, phase: 'done' });
    this.opts.onParagraphsChange?.(next.paragraphs);
    this.opts.onSelectionChange?.(next.selection);
    this.opts.onReplace?.({ from, to: r.text, action: r.action, paragraphs: next.paragraphs });
    this.say('general.aiRewrite.replacedNote');
  }

  restore() {
    const o = this.original;
    if (!o || !this.s.replaced) return;
    this.halt();
    this.original = null;
    this.set({ paragraphs: o.paragraphs, selection: o.selection, lang: o.lang, replaced: false, result: null, stream: '', phase: 'tools' });
    this.opts.onParagraphsChange?.([...o.paragraphs]);
    this.opts.onSelectionChange?.(o.selection);
    this.say('general.aiRewrite.restored');
  }

  toggleChanges() {
    this.set({ changes: !this.s.changes });
  }

  /** Stops any run and its timers (the view unmounts). */
  destroy() {
    this.halt();
    this.listeners.clear();
  }
}

/* ── DOM helpers for the views ── */

/** The last line of the selected words on screen (the panel goes under it), or the element's box. */
export function rewriteAnchorRect(el: HTMLElement): DOMRect {
  const lines = Array.from(el.getClientRects()).filter((r) => r.width > 2);
  return lines[lines.length - 1] ?? el.getBoundingClientRect();
}

/**
 * The panel that changes shape: from its old size to its new one (measured
 * now, with its own width and height unset); `morphingClass` goes on its
 * first child (the clip) while it moves. Returns
 * a cancel function. Does nothing when the size is the same.
 */
export function morphRewriteBox(
  el: HTMLElement,
  from: { width: number; height: number },
  { duration = 420, morphingClass }: { duration?: number; morphingClass?: string } = {},
): () => void {
  el.style.width = '';
  el.style.height = '';
  const to = { width: el.offsetWidth, height: el.offsetHeight };
  if (to.width === from.width && to.height === from.height) return () => {};
  const transition = el.style.transition;
  el.style.transition = 'none';
  el.style.width = `${from.width}px`;
  el.style.height = `${from.height}px`;
  const clip = (el.firstElementChild as HTMLElement | null) ?? el;
  if (morphingClass) clip.classList.add(morphingClass);
  void el.offsetWidth;
  el.style.transition = transition;
  el.style.width = `${to.width}px`;
  el.style.height = `${to.height}px`;
  const timer = setTimeout(() => {
    el.style.width = '';
    el.style.height = '';
    if (morphingClass) clip.classList.remove(morphingClass);
  }, duration);
  return () => {
    clearTimeout(timer);
    el.style.width = '';
    el.style.height = '';
    if (morphingClass) clip.classList.remove(morphingClass);
  };
}

/** Arrow / Home / End inside a toolbar row: one tab stop that moves with focus (WAI-ARIA toolbar). */
export function roveRewriteToolbar(event: KeyboardEvent, toolbar: HTMLElement): void {
  if (event.altKey || event.metaKey || event.ctrlKey) return;
  const items = Array.from(toolbar.querySelectorAll<HTMLElement>('button:not([role^="menuitem"]):not(:disabled)')).filter(
    (b) => b.closest('[role="toolbar"]') === toolbar,
  );
  const i = items.indexOf(event.target as HTMLElement);
  if (i < 0) return;
  const j = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: items.length - 1 }[event.key];
  if (j == null) return;
  event.preventDefault();
  const next = items[(j + items.length) % items.length]!;
  items.forEach((b) => (b.tabIndex = b === next ? 0 : -1));
  next.focus();
}

/** One tab stop per toolbar: the `[data-rw-first]` button (or the first one) takes it. */
export function resetRewriteToolbars(root: HTMLElement): void {
  root.querySelectorAll<HTMLElement>('[role="toolbar"]').forEach((bar) => {
    const items = Array.from(bar.querySelectorAll<HTMLElement>('button:not([role^="menuitem"])')).filter(
      (b) => b.closest('[role="toolbar"]') === bar,
    );
    if (items.some((b) => b.tabIndex === 0 && !b.hasAttribute('disabled') && b === document.activeElement)) return;
    const first = items.find((b) => b.hasAttribute('data-rw-first') && !b.hasAttribute('disabled')) ?? items.find((b) => !b.hasAttribute('disabled'));
    items.forEach((b) => (b.tabIndex = b === first ? 0 : -1));
  });
}
