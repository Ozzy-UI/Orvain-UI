/**
 * Rich-text document model shared by the React and Vue `TextAreaWithToolbar`.
 *
 * Every HTML string that enters the editor (a `value`, a paste, a drop, the
 * live DOM after native typing) is read into this model and written back out
 * by `serializeRichText`. Output is only ever produced from the model, so the
 * allow-list is structural: text is escaped, and the only markup that can come
 * out is `<blockquote>` around quoted paragraphs, `<p>` (optional `text-align`
 * and a 24px `margin-left` indent), `<br>`, `<strong>`, `<em>`, `<u>` and
 * `<span>` with validated `color` / `font-family` / `font-size`. Scripts,
 * event handlers, URLs and every other tag or style are dropped on the way in.
 */

export type RichTextMark = 'bold' | 'italic' | 'underline';
export type RichTextStyle = 'color' | 'fontFamily' | 'fontSize';
export type RichTextAlign = 'left' | 'center' | 'right';

/** Formatting carried by a run of text. Absent = off / inherited default. */
export interface RichTextMarks {
  bold?: true;
  italic?: true;
  underline?: true;
  color?: string;
  fontFamily?: string;
  fontSize?: string;
}

/** A change to marks: `false` / `null` removes a mark or style. */
export interface RichTextMarkPatch {
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  color?: string | null;
  fontFamily?: string | null;
  fontSize?: string | null;
}

export interface RichTextRun {
  /** Text; `\n` is a line break (`<br>`). */
  text: string;
  marks: RichTextMarks;
}

export interface RichTextBlock {
  align: RichTextAlign;
  runs: RichTextRun[];
  /** Inside a block quote. Absent = not quoted. */
  quote?: true;
  /** Indent steps of {@link RICH_TEXT_INDENT_STEP}px (0 to {@link RICH_TEXT_MAX_INDENT}). Absent = 0. */
  indent?: number;
}

/** One indent step, in px (`spacing.24`). */
const RICH_TEXT_INDENT_STEP = 24;
/** Deepest indent the editor produces; the model keeps a number so more levels can follow. */
const RICH_TEXT_MAX_INDENT = 1;

export type RichTextDoc = RichTextBlock[];

/** A caret position: block index + character offset inside the block. */
export interface RichTextPos {
  block: number;
  offset: number;
}

/** What the toolbar shows for the current selection. */
export interface RichTextFormat {
  bold: boolean;
  italic: boolean;
  underline: boolean;
  align: RichTextAlign;
  /** Every paragraph the selection touches is quoted. */
  quote: boolean;
  /** The smallest indent among the paragraphs the selection touches. */
  indent: number;
  /** `undefined` when the selection has no explicit value or mixes several. */
  color: string | undefined;
  fontFamily: string | undefined;
  fontSize: string | undefined;
}

const BOOL_MARKS = ['bold', 'italic', 'underline'] as const;
const STYLE_MARKS = ['color', 'fontFamily', 'fontSize'] as const;

/* ── Style values ────────────────────────────────────────────── */

const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/;
const RGB = /^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*(?:,\s*(\d*\.?\d+)\s*)?\)$/;
const NAMED_COLOR = /^[a-z]{3,20}$/;
const FONT_FAMILY = /^[\w\s,'"-]{1,100}$/;
const FONT_SIZE = /^(\d{1,3}(?:\.\d{1,2})?)(px|pt|em|rem|%)$/;
const FONT_SIZE_MAX: Record<string, number> = { px: 200, pt: 150, em: 12, rem: 12, '%': 1200 };

/** A CSS colour from the allow-list (hex, rgb[a](), a bare keyword), normalised, or `undefined`. */
function cleanRichTextColor(value: string): string | undefined {
  const v = value.trim().toLowerCase();
  if (HEX.test(v)) return v.length === 4 ? `#${[...v.slice(1)].map((c) => c + c).join('')}` : v;
  const m = RGB.exec(v);
  if (m) {
    const rgb = [m[1], m[2], m[3]].map(Number);
    if (rgb.some((n) => n > 255)) return undefined;
    const alpha = m[4] === undefined ? 1 : Number(m[4]);
    if (!(alpha >= 0)) return undefined;
    if (alpha >= 1) return `#${rgb.map((n) => n.toString(16).padStart(2, '0')).join('')}`;
    return `rgba(${rgb.join(', ')}, ${alpha})`;
  }
  return NAMED_COLOR.test(v) && v !== 'expression' ? v : undefined;
}

/** A font-family list made only of names, quotes, commas and hyphens, or `undefined`. */
function cleanRichTextFontFamily(value: string): string | undefined {
  const v = value.trim().replace(/\s+/g, ' ');
  return v && FONT_FAMILY.test(v) ? v : undefined;
}

/** A font size with a unit (px, pt, em, rem, %) inside sane bounds, or `undefined`. */
function cleanRichTextFontSize(value: string): string | undefined {
  const m = FONT_SIZE.exec(value.trim().toLowerCase());
  if (!m) return undefined;
  const n = Number(m[1]);
  const unit = m[2]!;
  return n > 0 && n <= (FONT_SIZE_MAX[unit] ?? 0) ? `${m[1]}${unit}` : undefined;
}

const CLEAN_STYLE: Record<RichTextStyle, (v: string) => string | undefined> = {
  color: cleanRichTextColor,
  fontFamily: cleanRichTextFontFamily,
  fontSize: cleanRichTextFontSize,
};

function parseStyle(style: string | null): Map<string, string> {
  const out = new Map<string, string>();
  if (!style) return out;
  for (const decl of style.split(';')) {
    const i = decl.indexOf(':');
    if (i < 0) continue;
    out.set(decl.slice(0, i).trim().toLowerCase(), decl.slice(i + 1).trim());
  }
  return out;
}

/** A block with its quote / indent set only when on, so equal blocks compare equal. */
function makeBlock(align: RichTextAlign, runs: RichTextRun[], quote?: boolean, indent?: number): RichTextBlock {
  const block: RichTextBlock = { align, runs };
  if (quote) block.quote = true;
  const level = Math.min(Math.max(Math.trunc(indent ?? 0), 0), RICH_TEXT_MAX_INDENT);
  if (level) block.indent = level;
  return block;
}

const blockWith = (b: RichTextBlock, runs: RichTextRun[]) => makeBlock(b.align, runs, b.quote, b.indent);

const LENGTH = /^(-?\d*\.?\d+)(px|pt|em|rem)$/;
const PX_PER: Record<string, number> = { px: 1, pt: 4 / 3, em: 16, rem: 16 };

/**
 * Indent steps from a block's own markup: a start margin / padding of at least
 * one step (Google Docs writes `margin-left: 36pt`) or Quill's `ql-indent-N`.
 */
function indentOf(style: Map<string, string>, className: string | null): number {
  for (const prop of ['margin-left', 'margin-inline-start', 'padding-left']) {
    const m = LENGTH.exec(style.get(prop)?.trim().toLowerCase() ?? '');
    if (m && Number(m[1]) * PX_PER[m[2]!]! >= RICH_TEXT_INDENT_STEP) return 1;
  }
  return /(?:^|\s)ql-indent-[1-9]/.test(className ?? '') ? 1 : 0;
}

function cleanAlign(value: string | null | undefined): RichTextAlign | undefined {
  switch (value?.trim().toLowerCase()) {
    case 'left':
    case 'start':
      return 'left';
    case 'center':
      return 'center';
    case 'right':
    case 'end':
      return 'right';
    default:
      return undefined;
  }
}

/* ── Marks ───────────────────────────────────────────────────── */

export function applyMarkPatch(marks: RichTextMarks, patch: RichTextMarkPatch): RichTextMarks {
  const out: RichTextMarks = { ...marks };
  for (const k of BOOL_MARKS) {
    if (patch[k] === true) out[k] = true;
    else if (patch[k] === false) delete out[k];
  }
  for (const k of STYLE_MARKS) {
    const v = patch[k];
    if (v === null) delete out[k];
    else if (v !== undefined) {
      const clean = CLEAN_STYLE[k](v);
      if (clean) out[k] = clean;
      else delete out[k];
    }
  }
  return out;
}

function sameMarks(a: RichTextMarks, b: RichTextMarks): boolean {
  return (
    a.bold === b.bold &&
    a.italic === b.italic &&
    a.underline === b.underline &&
    a.color === b.color &&
    a.fontFamily === b.fontFamily &&
    a.fontSize === b.fontSize
  );
}

/* ── Reading HTML / DOM into the model ───────────────────────── */

const BLOCK_TAGS = new Set([
  'address', 'article', 'aside', 'blockquote', 'caption', 'dd', 'details', 'dialog', 'div', 'dl', 'dt',
  'fieldset', 'figcaption', 'figure', 'footer', 'form', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'header',
  'hgroup', 'hr', 'li', 'main', 'nav', 'ol', 'p', 'pre', 'section', 'summary', 'table', 'tbody', 'td',
  'tfoot', 'th', 'thead', 'tr', 'ul',
]);

/** Elements dropped with everything inside them. */
const DROP_TAGS = new Set([
  'applet', 'area', 'audio', 'base', 'button', 'canvas', 'embed', 'frame', 'frameset', 'head', 'iframe',
  'img', 'input', 'link', 'map', 'math', 'meta', 'noembed', 'noframes', 'noscript', 'object', 'optgroup',
  'option', 'param', 'picture', 'plaintext', 'portal', 'script', 'select', 'source', 'style', 'svg',
  'template', 'textarea', 'title', 'track', 'video', 'xml', 'xmp',
]);

export interface RichTextReadOptions {
  /**
   * Clipboard / drag-and-drop content from elsewhere: keep only bold, italic,
   * underline and paragraphs (foreign colours, fonts and sizes are dropped)
   * and collapse source-code whitespace the way a browser renders it.
   */
  foreign?: boolean;
}

/** Minimal read-only view of a node, so one reader serves the DOM and the string parser. */
interface NodeAdapter<N> {
  kind(n: N): 'text' | 'element' | 'other';
  text(n: N): string;
  tag(n: N): string;
  attr(n: N, name: string): string | null;
  children(n: N): ArrayLike<N>;
}

/** Where a DOM node landed in the model; used to map selections. */
export interface RichTextDomItem<N> {
  node: N;
  kind: 'text' | 'br' | 'placeholder' | 'block';
  block: number;
  start: number;
  length: number;
}

/** Block-level context inherited by a node's content. */
interface BlockContext {
  align: RichTextAlign;
  quote: boolean;
  indent: number;
}

interface OpenBlock extends BlockContext {
  runs: RichTextRun[];
  owner: unknown;
  length: number;
}

function readTree<N>(
  root: N,
  a: NodeAdapter<N>,
  options: RichTextReadOptions,
  wantItems: boolean,
): { doc: RichTextDoc; items: RichTextDomItem<N>[] } {
  const foreign = options.foreign === true;
  const doc: RichTextDoc = [];
  const items: (RichTextDomItem<N> & { open?: OpenBlock })[] = [];
  let cur: OpenBlock | null = null;
  let lastBr: (RichTextDomItem<N> & { open?: OpenBlock }) | null = null;

  const close = (owner?: unknown) => {
    if (!cur) return;
    if (cur.length > 0 || (owner !== undefined && cur.owner === owner)) {
      // A trailing <br> renders nothing on its own: it only gives an empty
      // line its height. Drop it from the text.
      if (lastBr && lastBr.open === cur && lastBr.start === cur.length - 1) {
        const run = cur.runs[cur.runs.length - 1]!;
        run.text = run.text.slice(0, -1);
        if (!run.text) cur.runs.pop();
        cur.length -= 1;
        lastBr.kind = 'placeholder';
        lastBr.length = 0;
      }
      if (foreign) trimBlock(cur);
      doc.push(makeBlock(cur.align, cur.runs, cur.quote, cur.indent));
    }
    cur = null;
    lastBr = null;
  };

  const open = (ctx: BlockContext, owner: unknown) => {
    if (cur && cur.length > 0) close();
    cur = { ...ctx, runs: [], owner, length: 0 };
    if (wantItems) items.push({ node: owner as N, kind: 'block', block: -1, start: 0, length: 0, open: cur });
  };

  const append = (text: string, marks: RichTextMarks, ctx: BlockContext, node: N, kind: 'text' | 'br') => {
    if (!cur) cur = { ...ctx, runs: [], owner: null, length: 0 };
    const start = cur.length;
    const last = cur.runs[cur.runs.length - 1];
    if (last && sameMarks(last.marks, marks)) last.text += text;
    else cur.runs.push({ text, marks });
    cur.length += text.length;
    if (wantItems || kind === 'br') {
      const item = { node, kind, block: -1, start, length: text.length, open: cur };
      if (wantItems) items.push(item);
      if (kind === 'br') lastBr = item;
    }
  };

  const visit = (n: N, marks: RichTextMarks, ctx: BlockContext, inQuoteWrapper = false) => {
    const kind = a.kind(n);
    if (kind === 'text') {
      let text = a.text(n).replace(/\r\n?/g, '\n');
      if (foreign) {
        text = text.replace(/[\t\n\f ]+/g, ' ');
        if (!cur || cur.length === 0 || lastCharIsBreak(cur)) text = text.replace(/^ /, '');
      }
      text = stripControls(text.replace(NBSP, ' '));
      if (!text) return;
      // Source formatting between blocks (or between a <blockquote> and its
      // paragraphs) is not content.
      if ((!cur || (inQuoteWrapper && cur.length === 0)) && /^\s+$/.test(text)) return;
      append(text, marks, ctx, n, 'text');
      return;
    }
    if (kind !== 'element') return;
    const tag = a.tag(n);
    if (DROP_TAGS.has(tag)) return;
    if (tag === 'br') {
      append('\n', marks, ctx, n, 'br');
      return;
    }
    const style = parseStyle(a.attr(n, 'style'));
    const isBlock = BLOCK_TAGS.has(tag);
    const isQuote = tag === 'blockquote';
    const blockCtx: BlockContext = isBlock
      ? {
          align: cleanAlign(style.get('text-align') ?? a.attr(n, 'align')) ?? ctx.align,
          quote: ctx.quote || isQuote,
          indent: Math.max(ctx.indent, indentOf(style, a.attr(n, 'class'))),
        }
      : ctx;
    const childMarks = elementMarks(tag, style, a, n, marks, foreign);
    if (isBlock) open(blockCtx, n);
    const kids = a.children(n);
    for (let i = 0; i < kids.length; i++) visit(kids[i]!, childMarks, blockCtx, isBlock ? isQuote : inQuoteWrapper);
    if (isBlock) close(n);
  };

  const kids = a.children(root);
  for (let i = 0; i < kids.length; i++) visit(kids[i]!, {}, { align: 'left', quote: false, indent: 0 });
  close();

  // Resolve each item's block index now that the blocks are final. An anchor
  // of a discarded wrapper (a <div> around paragraphs) points at the block
  // that follows it.
  const blockOf = new Map<RichTextRun[], number>();
  doc.forEach((b, i) => blockOf.set(b.runs, i));
  const resolved: RichTextDomItem<N>[] = new Array(items.length);
  let following = Math.max(doc.length - 1, 0);
  for (let i = items.length - 1; i >= 0; i--) {
    const it = items[i]!;
    const known = it.open ? blockOf.get(it.open.runs) : undefined;
    const block = known ?? following;
    following = block;
    resolved[i] = { node: it.node, kind: it.kind, block, start: it.kind === 'block' ? 0 : it.start, length: it.length };
  }
  return { doc: normalizeDoc(doc), items: resolved };
}

const NBSP = new RegExp(String.fromCharCode(0xa0), 'g');

/** Drops C0 control characters (other than tab and newline) and DEL. */
function stripControls(text: string): string {
  let out = '';
  for (const ch of text) {
    const c = ch.charCodeAt(0);
    if (c === 9 || c === 10 || (c >= 32 && c !== 127)) out += ch;
  }
  return out;
}

function lastCharIsBreak(b: OpenBlock): boolean {
  const last = b.runs[b.runs.length - 1];
  return !!last && last.text.endsWith('\n');
}

function trimBlock(b: OpenBlock) {
  const last = b.runs[b.runs.length - 1];
  if (last) last.text = last.text.replace(/ +$/, '');
}

function elementMarks<N>(
  tag: string,
  style: Map<string, string>,
  a: NodeAdapter<N>,
  n: N,
  base: RichTextMarks,
  foreign: boolean,
): RichTextMarks {
  const patch: RichTextMarkPatch = {};
  if (tag === 'strong' || tag === 'b') patch.bold = true;
  if (tag === 'em' || tag === 'i') patch.italic = true;
  if (tag === 'u' || tag === 'ins') patch.underline = true;
  const weight = style.get('font-weight');
  if (weight) {
    const w = weight.toLowerCase();
    if (w === 'bold' || w === 'bolder' || Number(w) >= 600) patch.bold = true;
    else if (w === 'normal' || w === 'lighter' || Number(w) <= 500) patch.bold = false;
  }
  const fontStyle = style.get('font-style')?.toLowerCase();
  if (fontStyle === 'italic' || fontStyle === 'oblique') patch.italic = true;
  else if (fontStyle === 'normal') patch.italic = false;
  const deco = (style.get('text-decoration-line') ?? style.get('text-decoration'))?.toLowerCase();
  if (deco?.includes('underline')) patch.underline = true;
  else if (deco === 'none') patch.underline = false;
  if (!foreign) {
    const color = style.get('color') ?? (tag === 'font' ? a.attr(n, 'color') : null);
    const family = style.get('font-family') ?? (tag === 'font' ? a.attr(n, 'face') : null);
    const size = style.get('font-size');
    if (color) patch.color = color;
    if (family) patch.fontFamily = family;
    if (size) patch.fontSize = size;
  }
  return Object.keys(patch).length ? applyMarkPatch(base, patch) : base;
}

/** Merges equal neighbouring runs and drops empty ones. */
function normalizeDoc(doc: RichTextDoc): RichTextDoc {
  return doc.map((b) => {
    const runs: RichTextRun[] = [];
    for (const r of b.runs) {
      if (!r.text) continue;
      const last = runs[runs.length - 1];
      if (last && sameMarks(last.marks, r.marks)) last.text += r.text;
      else runs.push({ text: r.text, marks: r.marks });
    }
    return blockWith(b, runs);
  });
}

/* ── A small, forgiving HTML tokenizer (no DOM needed, so SSR-safe) ── */

interface HtmlElement {
  tag: string;
  attrs: Record<string, string>;
  children: (HtmlElement | string)[];
}

const VOID_TAGS = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
const RAW_TEXT_TAGS = new Set(['script', 'style', 'textarea', 'title', 'xmp', 'iframe', 'noembed', 'noframes', 'noscript', 'plaintext']);
const NAMED_ENTITIES: Record<string, string> = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: String.fromCharCode(0xa0), copy: '©', reg: '®', trade: '™',
  hellip: '…', mdash: '—', ndash: '–', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', bull: '•', middot: '·',
};

function decodeEntities(s: string): string {
  if (!s.includes('&')) return s;
  return s.replace(/&(#\d+|#x[0-9a-f]+|[a-z][a-z0-9]*);?/gi, (m, e: string) => {
    if (e[0] === '#') {
      const code = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      if (!code || code > 0x10ffff || (code >= 0xd800 && code <= 0xdfff)) return String.fromCharCode(0xfffd);
      return String.fromCodePoint(code);
    }
    return NAMED_ENTITIES[e.toLowerCase()] ?? m;
  });
}

const START_TAG = /<([a-zA-Z][^\s/>]*)/y;
const ATTR = /[\s/]*([^\s"'>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/y;
const TAG_END = /[\s/]*>/y;
const END_TAG = /<\/([a-zA-Z][^\s/>]*)[^>]*>/y;

/** Deepest element nesting kept; deeper elements are flattened into their parent (real content is far shallower). */
const MAX_HTML_DEPTH = 200;

function parseHtmlTree(html: string): HtmlElement {
  const root: HtmlElement = { tag: '#root', attrs: {}, children: [] };
  const stack: HtmlElement[] = [root];
  const top = () => stack[stack.length - 1]!;
  const text = (s: string) => {
    if (s) top().children.push(decodeEntities(s));
  };
  const n = html.length;
  /** Lowercased once, for the raw-text close tag lookups. */
  let lower: string | undefined;
  let i = 0;
  while (i < n) {
    const lt = html.indexOf('<', i);
    if (lt < 0) {
      text(html.slice(i));
      break;
    }
    text(html.slice(i, lt));
    i = lt;
    if (html.startsWith('<!--', i)) {
      const end = html.indexOf('-->', i + 4);
      i = end < 0 ? n : end + 3;
      continue;
    }
    const next = html[i + 1] ?? '';
    if (next === '!' || next === '?') {
      const end = html.indexOf('>', i);
      i = end < 0 ? n : end + 1;
      continue;
    }
    if (next === '/') {
      END_TAG.lastIndex = i;
      const m = END_TAG.exec(html);
      if (!m) {
        const end = html.indexOf('>', i);
        i = end < 0 ? n : end + 1;
        continue;
      }
      i = END_TAG.lastIndex;
      const tag = m[1]!.toLowerCase();
      if (tag === 'br') {
        top().children.push({ tag: 'br', attrs: {}, children: [] });
        continue;
      }
      for (let d = stack.length - 1; d > 0; d--) {
        if (stack[d]!.tag === tag) {
          stack.length = d;
          break;
        }
      }
      continue;
    }
    START_TAG.lastIndex = i;
    const m = START_TAG.exec(html);
    if (!m) {
      text('<');
      i += 1;
      continue;
    }
    i = START_TAG.lastIndex;
    const el: HtmlElement = { tag: m[1]!.toLowerCase(), attrs: {}, children: [] };
    for (;;) {
      TAG_END.lastIndex = i;
      if (TAG_END.test(html)) {
        i = TAG_END.lastIndex;
        break;
      }
      ATTR.lastIndex = i;
      const am = ATTR.exec(html);
      if (!am || ATTR.lastIndex === i) {
        // Unterminated tag: nothing after it is trustworthy markup.
        i = n;
        break;
      }
      i = ATTR.lastIndex;
      const name = am[1]!.toLowerCase();
      if (!(name in el.attrs)) el.attrs[name] = decodeEntities(am[2] ?? am[3] ?? am[4] ?? '');
    }
    if (RAW_TEXT_TAGS.has(el.tag)) {
      lower ??= html.toLowerCase();
      const close = lower.indexOf(`</${el.tag}`, i);
      i = close < 0 ? n : close;
      top().children.push(el);
      continue;
    }
    if (BLOCK_TAGS.has(el.tag)) {
      // A block start closes an open paragraph, as the HTML parser does.
      for (let d = stack.length - 1; d > 0; d--) {
        if (stack[d]!.tag === 'p') {
          stack.length = d;
          break;
        }
      }
    }
    top().children.push(el);
    if (!VOID_TAGS.has(el.tag) && stack.length < MAX_HTML_DEPTH) stack.push(el);
  }
  return root;
}

const treeAdapter: NodeAdapter<HtmlElement | string> = {
  kind: (n) => (typeof n === 'string' ? 'text' : 'element'),
  text: (n) => (typeof n === 'string' ? n : ''),
  tag: (n) => (typeof n === 'string' ? '' : n.tag),
  attr: (n, name) => (typeof n === 'string' ? null : n.attrs[name] ?? null),
  children: (n) => (typeof n === 'string' ? [] : n.children),
};

const domAdapter: NodeAdapter<Node> = {
  kind: (n) => (n.nodeType === 3 ? 'text' : n.nodeType === 1 ? 'element' : 'other'),
  text: (n) => n.nodeValue ?? '',
  tag: (n) => (n as Element).localName,
  attr: (n, name) => (n as Element).getAttribute(name),
  children: (n) => n.childNodes,
};

/** Reads an HTML string (a value, or clipboard HTML with `foreign`) into the model. */
export function parseRichText(html: string, options: RichTextReadOptions = {}): RichTextDoc {
  return readTree<HtmlElement | string>(parseHtmlTree(html), treeAdapter, options, false).doc;
}

/** Reads the live editor DOM into the model, with where each node landed. */
export function readRichTextDom(root: Node): { doc: RichTextDoc; items: RichTextDomItem<Node>[] } {
  return readTree<Node>(root, domAdapter, {}, true);
}

/* ── Writing the model out ───────────────────────────────────── */

const escapeText = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escapeAttr = (s: string) => escapeText(s).replace(/"/g, '&quot;');

/** Builds output nodes of any kind (an HTML string, framework vnodes) from the model. */
export interface RichTextRenderer<T> {
  element(tag: RichTextTag, style: string | undefined, children: T[]): T;
  text(text: string): T;
}

export type RichTextTag = 'blockquote' | 'p' | 'br' | 'strong' | 'em' | 'u' | 'span';

function styledText<T>(run: RichTextRun, r: RichTextRenderer<T>): T[] {
  const parts: T[] = [];
  run.text.split('\n').forEach((line, i) => {
    if (i > 0) parts.push(r.element('br', undefined, []));
    if (line) parts.push(r.text(line));
  });
  const { marks: m } = run;
  const style = [
    m.color && `color: ${m.color}`,
    m.fontFamily && `font-family: ${m.fontFamily}`,
    m.fontSize && `font-size: ${m.fontSize}`,
  ]
    .filter(Boolean)
    .join('; ');
  return style ? [r.element('span', style, parts)] : parts;
}

const MARK_TAGS = [
  ['bold', 'strong'],
  ['italic', 'em'],
  ['underline', 'u'],
] as const;

/** Neighbouring runs that share a mark share its element: `<em>a<u>b</u></em>`. */
function renderRuns<T>(runs: RichTextRun[], r: RichTextRenderer<T>, depth = 0): T[] {
  const layer = MARK_TAGS[depth];
  if (!layer) return runs.flatMap((run) => styledText(run, r));
  const [mark, tag] = layer;
  const out: T[] = [];
  for (let i = 0; i < runs.length; ) {
    const on = !!runs[i]!.marks[mark];
    let j = i;
    while (j < runs.length && !!runs[j]!.marks[mark] === on) j++;
    const inner = renderRuns(runs.slice(i, j), r, depth + 1);
    if (on) out.push(r.element(tag, undefined, inner));
    else out.push(...inner);
    i = j;
  }
  return out;
}

function renderBlock<T>(b: RichTextBlock, r: RichTextRenderer<T>): T {
  const text = blockText(b);
  const children = renderRuns(b.runs, r);
  if (text === '' || text.endsWith('\n')) children.push(r.element('br', undefined, []));
  const style = [
    b.align !== 'left' && `text-align: ${b.align}`,
    b.indent && `margin-left: ${b.indent * RICH_TEXT_INDENT_STEP}px`,
  ]
    .filter(Boolean)
    .join('; ');
  return r.element('p', style || undefined, children);
}

/**
 * The editor's paragraphs as renderer nodes: always at least one (empty)
 * paragraph. An empty line needs a <br> to have height; so does a paragraph
 * ending in a line break. Neighbouring quoted paragraphs share one
 * `<blockquote>`.
 */
export function renderRichText<T>(doc: RichTextDoc, r: RichTextRenderer<T>): T[] {
  const blocks = doc.length ? doc : [emptyBlock()];
  const out: T[] = [];
  for (let i = 0; i < blocks.length; ) {
    if (!blocks[i]!.quote) {
      out.push(renderBlock(blocks[i++]!, r));
      continue;
    }
    const quoted: T[] = [];
    while (i < blocks.length && blocks[i]!.quote) quoted.push(renderBlock(blocks[i++]!, r));
    out.push(r.element('blockquote', undefined, quoted));
  }
  return out;
}

const htmlRenderer: RichTextRenderer<string> = {
  element: (tag, style, children) =>
    tag === 'br' ? '<br>' : `<${tag}${style ? ` style="${escapeAttr(style)}"` : ''}>${children.join('')}</${tag}>`,
  text: escapeText,
};

/** The markup the editor renders: always at least one (empty) paragraph. */
export function serializeRichText(doc: RichTextDoc): string {
  return renderRichText(doc, htmlRenderer).join('');
}

/** The public value: the serialized document, or `''` when there is no content. */
export function richTextValue(doc: RichTextDoc): string {
  return isRichTextEmpty(doc) ? '' : serializeRichText(doc);
}

function isRichTextEmpty(doc: RichTextDoc): boolean {
  return doc.length === 0 || (doc.length === 1 && doc[0]!.runs.length === 0);
}

/** Sanitizes an HTML string to the editor's allow-list. */
export function sanitizeRichText(html: string, options: RichTextReadOptions = {}): string {
  return richTextValue(parseRichText(html, options));
}

export function richTextDocText(doc: RichTextDoc): string {
  return doc.map(blockText).join('\n');
}

/* ── Positions and editing operations ────────────────────────── */

const emptyBlock = (align: RichTextAlign = 'left'): RichTextBlock => ({ align, runs: [] });

function blockText(b: RichTextBlock): string {
  return b.runs.map((r) => r.text).join('');
}

function blockLength(b: RichTextBlock | undefined): number {
  return b ? b.runs.reduce((n, r) => n + r.text.length, 0) : 0;
}

/** Positions as one number: block boundaries count as one character. */
export function toGlobal(doc: RichTextDoc, pos: RichTextPos): number {
  let g = 0;
  for (let i = 0; i < pos.block && i < doc.length; i++) g += blockLength(doc[i]) + 1;
  return g + pos.offset;
}

export function fromGlobal(doc: RichTextDoc, g: number): RichTextPos {
  const blocks = doc.length ? doc : [emptyBlock()];
  let rest = Math.max(0, g);
  for (let i = 0; i < blocks.length; i++) {
    const len = blockLength(blocks[i]);
    if (rest <= len || i === blocks.length - 1) return { block: i, offset: Math.min(rest, len) };
    rest -= len + 1;
  }
  return { block: 0, offset: 0 };
}

export function docLength(doc: RichTextDoc): number {
  return Math.max(0, doc.reduce((n, b) => n + blockLength(b) + 1, 0) - 1);
}

function splitRuns(runs: RichTextRun[], offset: number): [RichTextRun[], RichTextRun[]] {
  const left: RichTextRun[] = [];
  const right: RichTextRun[] = [];
  let acc = 0;
  for (const r of runs) {
    const end = acc + r.text.length;
    if (end <= offset) left.push(r);
    else if (acc >= offset) right.push(r);
    else {
      left.push({ text: r.text.slice(0, offset - acc), marks: r.marks });
      right.push({ text: r.text.slice(offset - acc), marks: r.marks });
    }
    acc = end;
  }
  return [left, right];
}

const ordered = (doc: RichTextDoc, a: number, b: number): [RichTextPos, RichTextPos] => {
  const [s, e] = a <= b ? [a, b] : [b, a];
  return [fromGlobal(doc, s), fromGlobal(doc, e)];
};

/** The content between two global positions, as a document fragment. */
export function sliceDoc(doc: RichTextDoc, from: number, to: number): RichTextDoc {
  const [a, b] = ordered(doc, from, to);
  const out: RichTextDoc = [];
  for (let i = a.block; i <= b.block; i++) {
    const block = doc[i] ?? emptyBlock();
    let runs = block.runs;
    if (i === b.block) runs = splitRuns(runs, b.offset)[0];
    if (i === a.block) runs = splitRuns(runs, a.offset)[1];
    out.push(blockWith(block, runs));
  }
  return out;
}

/**
 * Replaces the range with a fragment. A one-block fragment goes inline; more
 * blocks split the paragraph. Returns the new document and the caret after
 * the inserted content.
 */
export function replaceRange(
  doc: RichTextDoc,
  from: number,
  to: number,
  fragment: RichTextDoc,
): { doc: RichTextDoc; caret: number } {
  const base = doc.length ? doc : [emptyBlock()];
  const [a, b] = ordered(base, from, to);
  const first = base[a.block]!;
  const lastBlock = base[b.block]!;
  const left = splitRuns(first.runs, a.offset)[0];
  const right = splitRuns(lastBlock.runs, b.offset)[1];
  const frag = fragment.length ? fragment : [emptyBlock()];
  // The first paragraph keeps the format of the one it lands in, and so does
  // the last when text follows it (the last always keeps its alignment). The
  // others keep their own quote / indent, and are quoted / indented when
  // pasted inside a quote / indent.
  const blocks: RichTextDoc = frag.map((f, i) => {
    const runs = [...(i === 0 ? left : []), ...f.runs];
    if (i === 0) return blockWith(first, runs);
    const isLast = i === frag.length - 1;
    if (isLast && right.length > 0) return blockWith(lastBlock, runs);
    return makeBlock(
      isLast ? lastBlock.align : f.align,
      runs,
      f.quote || (first.quote && lastBlock.quote),
      Math.max(f.indent ?? 0, Math.min(first.indent ?? 0, lastBlock.indent ?? 0)),
    );
  });
  const last = blocks[blocks.length - 1]!;
  const caretPos = { block: a.block + blocks.length - 1, offset: blockLength(last) };
  last.runs = [...last.runs, ...right];
  const next = normalizeDoc([...base.slice(0, a.block), ...blocks, ...base.slice(b.block + 1)]);
  return { doc: next, caret: toGlobal(next, caretPos) };
}

/** Applies `change` to the marks of every character in the range. */
export function formatRange(
  doc: RichTextDoc,
  from: number,
  to: number,
  change: (marks: RichTextMarks) => RichTextMarks,
): RichTextDoc {
  const [a, b] = ordered(doc, from, to);
  return normalizeDoc(
    doc.map((block, i) => {
      if (i < a.block || i > b.block) return block;
      const start = i === a.block ? a.offset : 0;
      const end = i === b.block ? b.offset : blockLength(block);
      const [before, rest] = splitRuns(block.runs, start);
      const [inside, after] = splitRuns(rest, end - start);
      return blockWith(block, [...before, ...inside.map((r) => ({ text: r.text, marks: change(r.marks) })), ...after]);
    }),
  );
}

/** Sets the alignment of every block the range touches. */
export function alignRange(doc: RichTextDoc, from: number, to: number, align: RichTextAlign): RichTextDoc {
  const base = doc.length ? doc : [emptyBlock()];
  const [a, b] = ordered(base, from, to);
  return base.map((block, i) =>
    i < a.block || i > b.block ? block : makeBlock(align, block.runs, block.quote, block.indent),
  );
}

/** Quotes (or unquotes) every block the range touches. */
export function quoteRange(doc: RichTextDoc, from: number, to: number, on: boolean): RichTextDoc {
  const base = doc.length ? doc : [emptyBlock()];
  const [a, b] = ordered(base, from, to);
  return base.map((block, i) =>
    i < a.block || i > b.block ? block : makeBlock(block.align, block.runs, on, block.indent),
  );
}

/**
 * Sets the indent of every block the range touches, to `level` or to what
 * `level(current)` returns; clamped to 0…{@link RICH_TEXT_MAX_INDENT}.
 */
export function indentRange(
  doc: RichTextDoc,
  from: number,
  to: number,
  level: number | ((current: number) => number),
): RichTextDoc {
  const base = doc.length ? doc : [emptyBlock()];
  const [a, b] = ordered(base, from, to);
  return base.map((block, i) => {
    if (i < a.block || i > b.block) return block;
    const next = typeof level === 'number' ? level : level(block.indent ?? 0);
    return makeBlock(block.align, block.runs, block.quote, next);
  });
}

/** Marks typed text would take at a caret: the character before it, else the first one. */
export function marksAt(doc: RichTextDoc, g: number): RichTextMarks {
  const pos = fromGlobal(doc, g);
  const block = doc[pos.block];
  if (!block || block.runs.length === 0) return {};
  if (pos.offset === 0) return block.runs[0]!.marks;
  let acc = 0;
  for (const r of block.runs) {
    acc += r.text.length;
    if (acc >= pos.offset) return r.marks;
  }
  return block.runs[block.runs.length - 1]!.marks;
}

/** The format of a selection: a mark is on only if every selected character has it. */
export function formatOf(
  doc: RichTextDoc,
  anchor: number,
  focus: number,
  pending: RichTextMarkPatch | null = null,
): RichTextFormat {
  const [s, e] = anchor <= focus ? [anchor, focus] : [focus, anchor];
  const startPos = fromGlobal(doc, s);
  const endPos = fromGlobal(doc, e);
  const align = doc[startPos.block]?.align ?? 'left';
  const touched = doc.slice(startPos.block, endPos.block + 1);
  const quote = touched.length > 0 && touched.every((b) => b.quote === true);
  const indent = touched.length ? Math.min(...touched.map((b) => b.indent ?? 0)) : 0;
  let marks: RichTextMarks | null = null;
  const mixed = new Set<RichTextStyle>();
  if (s !== e) {
    for (const block of sliceDoc(doc, s, e)) {
      for (const r of block.runs) {
        if (!r.text.replace(/\n/g, '')) continue;
        if (!marks) {
          marks = { ...r.marks };
          continue;
        }
        for (const k of BOOL_MARKS) if (!r.marks[k]) delete marks[k];
        for (const k of STYLE_MARKS) if (marks[k] !== r.marks[k]) mixed.add(k);
      }
    }
    for (const k of mixed) if (marks) delete marks[k];
  }
  const m = marks ?? applyMarkPatch(marksAt(doc, s), s === e && pending ? pending : {});
  return {
    bold: !!m.bold,
    italic: !!m.italic,
    underline: !!m.underline,
    align,
    quote,
    indent,
    color: m.color,
    fontFamily: m.fontFamily,
    fontSize: m.fontSize,
  };
}

/** The toolbar format for a value before the editor is mounted: the caret at the end. */
export function richTextFormat(html: string, pending: RichTextMarkPatch | null = null): RichTextFormat {
  const doc = parseRichText(html);
  const end = docLength(doc);
  return formatOf(doc, end, end, pending);
}
