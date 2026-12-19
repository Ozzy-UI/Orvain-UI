/**
 * The FAQ page engine shared by FaqPageBlock and FaqChaptersBlock (React and
 * Vue): the questions, their rich answers and the topics go in as data; this
 * module turns them plus the reader's state (search text, topic, which answers
 * are open, which were read, votes) into what a look draws, and implements the
 * search, the answer highlight, the helpful vote and the chapter scroll-spy
 * helpers that do not depend on a framework.
 */

import type { CodeToken } from './codeTokenizer';

/** One block of an answer. Inline `**bold**` and `[label](href)` are read in every text. */
export type FaqPart =
  | { type: 'p'; text: string }
  | { type: 'bullets'; items: string[] }
  | { type: 'steps'; items: string[] }
  /** `label` names the table for assistive tech. */
  | { type: 'table'; head: string[]; rows: string[][]; label?: string }
  | { type: 'tip'; text: string; tone?: 'info' | 'warning' }
  /** A command or snippet with a Copy button. Code stays monospace. */
  | { type: 'code'; code: string; title?: string };

/** The dot colour of a topic. */
export type FaqTone = 'brand' | 'success' | 'warning' | 'error' | 'neutral';

export interface FaqTopicBase {
  id: string;
  label: string;
  /** Dot colour in the card header. Default `neutral`. */
  tone?: FaqTone;
}

export interface FaqEntry {
  id: string;
  /** The `id` of its topic. */
  topic: string;
  question: string;
  /** The answer, as blocks. */
  answer: FaqPart[];
  /** Reading time in minutes (the refined look shows "2 min read"). */
  minutes?: number;
  /** How many readers found it helpful, and how many voted. */
  yes?: number;
  total?: number;
}

/** A piece of inline text: plain, bold, or a link. */
export interface FaqInline {
  text: string;
  bold?: boolean;
  href?: string;
}

/** Only these link targets are kept: http(s), mailto, tel, and relative (/, #, ?). */
const SAFE_HREF = /^(?:https?:|mailto:|tel:|\/|#|\?)/i;

function safeHref(raw: string): string | undefined {
  // Browsers ignore tabs/newlines/control chars inside a scheme (`java\tscript:`).
  // eslint-disable-next-line no-control-regex
  const href = raw.replace(/[\u0000-\u001f\u007f]/g, '').trim();
  return SAFE_HREF.test(href) ? href : undefined;
}

/** Reads `**bold**` and `[label](href)` out of a line of answer text. */
export function faqInline(text: string): FaqInline[] {
  const out: FaqInline[] = [];
  const re = /\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)]+)\)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push({ text: text.slice(last, m.index) });
    if (m[1] != null) out.push({ text: m[1], bold: true });
    else {
      const href = safeHref(m[3]!);
      out.push(href === undefined ? { text: m[2]! } : { text: m[2]!, href });
    }
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ text: text.slice(last) });
  return out;
}

const plain = (text: string) =>
  faqInline(text)
    .map((i) => i.text)
    .join('');

/** The words of an answer, for search. */
export function faqAnswerText(parts: readonly FaqPart[]): string {
  const out: string[] = [];
  for (const p of parts) {
    if (p.type === 'p' || p.type === 'tip') out.push(plain(p.text));
    else if (p.type === 'bullets' || p.type === 'steps') out.push(...p.items.map(plain));
    else if (p.type === 'table') out.push(...p.head, ...p.rows.flat());
    else out.push(p.code);
  }
  return out.join(' ').replace(/\s+/g, ' ').trim();
}

/** What search looks through: the question and the answer, lower-cased. */
function faqSearchText(entry: FaqEntry): string {
  return `${entry.question} ${faqAnswerText(entry.answer)}`.toLowerCase();
}

export const FAQ_ALL = 'all';

export interface FaqView {
  /** Entries that match the search text (any topic). */
  matched: string[];
  /** Entries to draw: the matches, narrowed to the topic when `byTopic`. */
  visible: string[];
  /** Matches per topic id, and `all`. They follow the search, not the topic. */
  counts: Record<string, number>;
}

export interface FaqQueryState {
  query: string;
  topic: string;
}

/** Search + topic: which entries show, and the counts the topic tabs carry. */
export function faqView(
  entries: readonly FaqEntry[],
  topics: readonly FaqTopicBase[],
  state: FaqQueryState,
  byTopic: boolean,
): FaqView {
  const q = state.query.trim().toLowerCase();
  const matched = entries.filter((e) => !q || faqSearchText(e).includes(q));
  const counts: Record<string, number> = { [FAQ_ALL]: matched.length };
  for (const t of topics) counts[t.id] = matched.filter((e) => e.topic === t.id).length;
  const visible = (byTopic && state.topic !== FAQ_ALL ? matched.filter((e) => e.topic === state.topic) : matched).map((e) => e.id);
  return { matched: matched.map((e) => e.id), visible, counts };
}

/* ─── Votes ──────────────────────────────────────────────────────────── */

export type FaqVoteValue = 'yes' | 'no';

/** `why` is the "What was missing?" step after a No; `thanks` is the thank-you. */
export interface FaqVoteState {
  stage: 'why' | 'thanks';
  vote?: FaqVoteValue;
  reason?: string;
}

/** The counts with the reader's vote added. A vote in the `why` step is not counted yet. */
export function faqVoteTotals(entry: Pick<FaqEntry, 'yes' | 'total'>, vote: FaqVoteState | undefined) {
  const counted = vote?.stage === 'thanks' && vote.vote != null;
  const yes = (entry.yes ?? 0) + (counted && vote?.vote === 'yes' ? 1 : 0);
  const total = (entry.total ?? 0) + (counted ? 1 : 0);
  return { yes, total, hasCounts: entry.total != null };
}

/* ─── State ──────────────────────────────────────────────────────────── */

export interface FaqState extends FaqQueryState {
  /** "Keep several open". */
  multi: boolean;
  /** Open answers, in the order they were opened. */
  open: string[];
  /** Answers that were opened at least once. */
  read: string[];
  votes: Record<string, FaqVoteState>;
}

export function faqInitialState(open: readonly string[] = [], multi = false): FaqState {
  const keep = multi ? [...open] : open.slice(-1);
  return { query: '', topic: FAQ_ALL, multi, open: keep, read: [...keep], votes: {} };
}

const withRead = (read: string[], id: string) => (read.includes(id) ? read : [...read, id]);

/** Opens or closes one answer. Without `multi`, opening one closes the others. */
export function faqToggle(state: FaqState, id: string): FaqState {
  if (state.open.includes(id)) return { ...state, open: state.open.filter((o) => o !== id) };
  return { ...state, open: state.multi ? [...state.open, id] : [id], read: withRead(state.read, id) };
}

/** Turning "keep several open" off folds everything but the answer opened last. */
export function faqSetMulti(state: FaqState, multi: boolean): FaqState {
  const open = !multi && state.open.length > 1 ? state.open.slice(-1) : state.open;
  return { ...state, multi, open };
}

/** A Yes goes straight to the thank-you; a No asks what was missing when `reasons` is on. */
export function faqCastVote(state: FaqState, id: string, vote: FaqVoteValue, reasons: boolean): FaqState {
  const next: FaqVoteState = vote === 'no' && reasons ? { stage: 'why', vote } : { stage: 'thanks', vote };
  return { ...state, votes: { ...state.votes, [id]: next } };
}

export function faqGiveReason(state: FaqState, id: string, reason: string): FaqState {
  return { ...state, votes: { ...state.votes, [id]: { stage: 'thanks', vote: 'no', reason } } };
}

export function faqUndoVote(state: FaqState, id: string): FaqState {
  const votes = { ...state.votes };
  delete votes[id];
  return { ...state, votes };
}

/* ─── Keyboard (WAI-ARIA accordion): Up / Down / Home / End between headers ── */

/** The header to focus for a key, or `null` when the key is not one of the accordion keys. */
export function faqHeaderTarget(key: string, index: number, count: number): number | null {
  if (count <= 0) return null;
  if (key === 'ArrowDown') return Math.min(index + 1, count - 1);
  if (key === 'ArrowUp') return Math.max(index - 1, 0);
  if (key === 'Home') return 0;
  if (key === 'End') return count - 1;
  return null;
}

/** Arrow keys, Home and End in a radio group: the radio to select, or `null`. */
export function faqRadioTarget(key: string, index: number, count: number): number | null {
  if (count <= 0) return null;
  if (key === 'ArrowRight' || key === 'ArrowDown') return (index + 1) % count;
  if (key === 'ArrowLeft' || key === 'ArrowUp') return (index - 1 + count) % count;
  if (key === 'Home') return 0;
  if (key === 'End') return count - 1;
  return null;
}

/* ─── DOM helpers (no framework) ─────────────────────────────────────── */

const MARK_ATTR = 'data-faq-mark';
const SKIP = '[data-faq-nohl]';

/**
 * Wraps every case-insensitive match of `query` inside `root` in a `<mark data-faq-mark>`,
 * first undoing the marks of the previous query. Text inside `[data-faq-nohl]` is left alone.
 * It only splits text nodes, so the framework's own elements stay where they are.
 */
export function faqHighlight(root: Element | null | undefined, query: string, markClass?: string): void {
  if (!root) return;
  root.querySelectorAll(`mark[${MARK_ATTR}]`).forEach((m) => m.replaceWith(document.createTextNode(m.textContent ?? '')));
  root.normalize();
  const q = query.trim().toLowerCase();
  if (!q) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.parentElement?.closest(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  const nodes: Text[] = [];
  while (walker.nextNode()) nodes.push(walker.currentNode as Text);
  for (const node of nodes) {
    const text = node.nodeValue ?? '';
    const lower = text.toLowerCase();
    let at = lower.indexOf(q);
    if (at < 0) continue;
    const frag = document.createDocumentFragment();
    let last = 0;
    while (at >= 0) {
      frag.append(text.slice(last, at));
      const mark = document.createElement('mark');
      mark.setAttribute(MARK_ATTR, '');
      if (markClass) mark.className = markClass;
      mark.textContent = text.slice(at, at + q.length);
      frag.append(mark);
      last = at + q.length;
      at = lower.indexOf(q, last);
    }
    frag.append(text.slice(last));
    node.replaceWith(frag);
  }
}

/**
 * Puts a sliding indicator (thumb or marker) over `row`'s child matching `selector`:
 * same size, moved with a transform so it can animate between the options.
 */
export function faqPlaceMark(row: Element | null | undefined, mark: HTMLElement | null | undefined, selector: string): void {
  if (!row || !mark) return;
  const target = row.querySelector<HTMLElement>(selector);
  if (!target) return;
  mark.style.width = `${target.offsetWidth}px`;
  mark.style.height = `${target.offsetHeight}px`;
  mark.style.transform = `translate(${target.offsetLeft}px, ${target.offsetTop}px)`;
}

/** The nearest scrolling ancestor of `el`, or `null` when the page itself scrolls. */
export function faqScrollParent(el: Element | null | undefined): HTMLElement | null {
  let node = el?.parentElement ?? null;
  while (node && node !== document.body && node !== document.documentElement) {
    const { overflowY } = getComputedStyle(node);
    if ((overflowY === 'auto' || overflowY === 'scroll') && node.scrollHeight > node.clientHeight) return node;
    node = node.parentElement;
  }
  return null;
}

/**
 * Which chapter the reader is in: the last one whose top has passed `offset`
 * (measured from the top of the scroller or the window). When the scroller is
 * at its end and the block's bottom is in view, the last chapter wins, so a
 * short final chapter can still light.
 */
export function faqChapterAt(sections: readonly HTMLElement[], offset: number, root: Element | null, scroller: HTMLElement | null): HTMLElement | undefined {
  if (!sections.length) return undefined;
  const top = scroller ? scroller.getBoundingClientRect().top : 0;
  let active = sections[0];
  for (const s of sections) if (s.getBoundingClientRect().top - top <= offset) active = s;
  const rootBottom = root?.getBoundingClientRect().bottom ?? Infinity;
  const viewBottom = scroller ? scroller.getBoundingClientRect().bottom : window.innerHeight;
  const end = scroller
    ? scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 2
    : window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
  if (end && rootBottom <= viewBottom + 2 && rootBottom > top + offset) active = sections[sections.length - 1];
  return active;
}

/* ─── Code in an answer ─────────────────────────────────────────────── */

/** A run of code: plain, a command word (`keyword`) or a quoted string. */
export interface FaqCodeToken {
  text: string;
  type?: 'keyword' | 'string';
}

/**
 * A light colouring for the shell commands and one-liners a help answer shows:
 * the command word and quoted strings. Newlines stay in the text.
 */
export function faqCodeTokens(code: string): FaqCodeToken[] {
  const out: FaqCodeToken[] = [];
  const re = /("[^"\n]*"|'[^'\n]*')|(^|\n)(\s*)([A-Za-z][\w.-]*)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(code))) {
    const start = m.index;
    if (m[1]) {
      if (start > last) out.push({ text: code.slice(last, start) });
      out.push({ text: m[1], type: 'string' });
      last = start + m[1].length;
    } else {
      const lead = (m[2] ?? '') + (m[3] ?? '');
      if (start + lead.length > last) out.push({ text: code.slice(last, start + lead.length) });
      out.push({ text: m[4]!, type: 'keyword' });
      last = start + lead.length + m[4]!.length;
    }
  }
  if (last < code.length) out.push({ text: code.slice(last) });
  return out;
}

/**
 * The same colouring as rows of CodeSnippet tokens (keyword, string, plain), one row per line.
 * A final newline ends the last line and adds no empty row, as in a `<pre>`.
 */
export function faqCodeLines(code: string): CodeToken[][] {
  const lines: CodeToken[][] = [[]];
  for (const tok of faqCodeTokens(code)) {
    tok.text.split('\n').forEach((part, k) => {
      if (k > 0) lines.push([]);
      if (part) lines[lines.length - 1]!.push({ content: part, type: tok.type ?? 'plain' });
    });
  }
  if (lines.length > 1 && lines[lines.length - 1]!.length === 0) lines.pop();
  return lines;
}
