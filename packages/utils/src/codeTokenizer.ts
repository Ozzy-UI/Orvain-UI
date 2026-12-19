/**
 * Tiny built-in syntax tokenizer for <CodeSnippet> (React + Vue).
 *
 * Covers the roles the Figma "CodeSnippet [v1]" (7489:54806) colours:
 * keywords, strings, comments, numbers, punctuation, function names,
 * variables, types, JSX/HTML tags + attributes, for JS / JSX / TS / TSX /
 * HTML / CSS. It is deliberately small (no grammar engine, no dependency):
 * apps that need full-fidelity highlighting pass their own tokens
 * (`tokens` / `highlight` props) from Shiki, Prism, etc.
 */

export type CodeTokenType =
  | 'plain'
  | 'keyword'
  | 'string'
  | 'comment'
  | 'number'
  | 'punctuation'
  | 'function'
  | 'variable'
  | 'type'
  | 'builtin'
  | 'tag'
  | 'attr'
  | 'text';

export interface CodeToken {
  /** Raw text of the token (never contains a newline once split into lines). */
  content: string;
  /** Semantic role, mapped to a Figma syntax colour. Defaults to `plain`. */
  type?: CodeTokenType;
  /** Explicit colour from an external highlighter (e.g. Shiki). Wins over `type`. */
  color?: string;
}

export type CodeLanguage = 'js' | 'jsx' | 'ts' | 'tsx' | 'html' | 'css' | 'plain';

const EXT_TO_LANGUAGE: Record<string, CodeLanguage> = {
  js: 'js',
  mjs: 'js',
  cjs: 'js',
  jsx: 'jsx',
  ts: 'ts',
  mts: 'ts',
  cts: 'ts',
  tsx: 'tsx',
  html: 'html',
  htm: 'html',
  vue: 'html',
  svg: 'html',
  xml: 'html',
  css: 'css',
  scss: 'css',
  less: 'css',
};

/** Guess a language from a file name such as `Counter.tsx`. */
export function inferCodeLanguage(fileName?: string): CodeLanguage {
  if (!fileName) return 'plain';
  const ext = fileName.split('.').pop()?.toLowerCase() ?? '';
  return EXT_TO_LANGUAGE[ext] ?? 'plain';
}

const JS_KEYWORDS = new Set([
  'abstract', 'as', 'async', 'await', 'break', 'case', 'catch', 'class', 'const', 'continue',
  'debugger', 'declare', 'default', 'delete', 'do', 'else', 'enum', 'export', 'extends',
  'false', 'finally', 'for', 'from', 'function', 'get', 'if', 'implements', 'import', 'in',
  'instanceof', 'interface', 'is', 'keyof', 'let', 'namespace', 'new', 'null', 'of',
  'private', 'protected', 'public', 'readonly', 'return', 'satisfies', 'set', 'static',
  'super', 'switch', 'this', 'throw', 'true', 'try', 'type', 'typeof', 'undefined', 'var',
  'void', 'while', 'with', 'yield',
]);

/** TS primitive type names — Figma colours `number` like a string literal. */
const TS_BUILTINS = new Set([
  'any', 'bigint', 'boolean', 'never', 'number', 'object', 'string', 'symbol', 'unknown',
]);

type Push = (content: string, type: CodeTokenType) => void;

function makeCollector(): { tokens: CodeToken[]; push: Push } {
  const tokens: CodeToken[] = [];
  const push: Push = (content, type) => {
    if (!content) return;
    const last = tokens[tokens.length - 1];
    if (last && last.type === type) last.content += content;
    else tokens.push({ content, type });
  };
  return { tokens, push };
}

const IDENT_START = /[A-Za-z_$]/;
const IDENT_PART = /[\w$]/;
const NUMBER_RE = /^(?:0[xX][\da-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|(?:\d[\d_]*\.?[\d_]*|\.\d[\d_]*)(?:[eE][+-]?\d+)?n?)/;

function readString(src: string, i: number): number {
  const quote = src[i];
  let j = i + 1;
  while (j < src.length) {
    const c = src[j];
    if (c === '\\') {
      j += 2;
      continue;
    }
    if (c === quote) return j + 1;
    if (c === '\n' && quote !== '`') return j;
    j += 1;
  }
  return j;
}

/* ── JS / TS (+ JSX) ─────────────────────────────────────────────────── */

function tokenizeScript(src: string, push: Push, jsx: boolean, start = 0, stopAtBrace = false): number {
  let i = start;
  let depth = 0;
  /** Last significant token, to decide whether `<` opens a JSX tag or `/` a regex. */
  let prev: { type: CodeTokenType; content: string } | null = null;
  const exprContext = () =>
    !prev ||
    (prev.type === 'punctuation' && !/[)\]}]$/.test(prev.content)) ||
    (prev.type === 'keyword' && /^(return|yield|await|case|default|else|do|in|of|typeof|void|new)$/.test(prev.content));

  while (i < src.length) {
    const c = src[i]!;
    const next = src[i + 1];

    if (stopAtBrace && c === '}' && depth === 0) return i;

    if (/\s/.test(c)) {
      let j = i + 1;
      while (j < src.length && /\s/.test(src[j]!)) j += 1;
      push(src.slice(i, j), 'plain');
      i = j;
      continue;
    }
    if (c === '/' && next === '/') {
      let j = src.indexOf('\n', i);
      if (j === -1) j = src.length;
      push(src.slice(i, j), 'comment');
      i = j;
      continue;
    }
    if (c === '/' && next === '*') {
      let j = src.indexOf('*/', i + 2);
      j = j === -1 ? src.length : j + 2;
      push(src.slice(i, j), 'comment');
      i = j;
      continue;
    }
    if (c === '"' || c === "'" || c === '`') {
      const j = readString(src, i);
      push(src.slice(i, j), 'string');
      prev = { type: 'string', content: '' };
      i = j;
      continue;
    }
    if (/\d/.test(c) || (c === '.' && next && /\d/.test(next))) {
      const m = NUMBER_RE.exec(src.slice(i));
      const len = m ? m[0].length : 1;
      push(src.slice(i, i + len), 'number');
      prev = { type: 'number', content: '' };
      i += len;
      continue;
    }
    if (IDENT_START.test(c)) {
      let j = i + 1;
      while (j < src.length && IDENT_PART.test(src[j]!)) j += 1;
      const word = src.slice(i, j);
      let k = j;
      while (k < src.length && (src[k] === ' ' || src[k] === '\t')) k += 1;
      let type: CodeTokenType;
      if (JS_KEYWORDS.has(word)) type = 'keyword';
      else if (TS_BUILTINS.has(word)) type = 'builtin';
      else if (src[k] === '(') type = 'function';
      else if (/^[A-Z]/.test(word)) type = 'type';
      else type = 'variable';
      push(word, type);
      prev = { type, content: word };
      i = j;
      continue;
    }
    if (jsx && c === '<' && next && /[A-Za-z>]/.test(next) && exprContext()) {
      i = tokenizeJsxElement(src, i, push);
      prev = { type: 'punctuation', content: ')' };
      continue;
    }
    if (c === '{') depth += 1;
    if (c === '}') depth -= 1;
    // Group runs of operator characters (`=>`, `?:`, `===`) into one token.
    let j = i + 1;
    if (!/[(){}[\];,]/.test(c)) {
      while (j < src.length && /[=+\-*/%<>!&|^~?:.]/.test(src[j]!) && !(src[j] === '/' && /[/*]/.test(src[j + 1] ?? ''))) j += 1;
    }
    const op = src.slice(i, j);
    push(op, 'punctuation');
    prev = { type: 'punctuation', content: op };
    i = j;
  }
  return i;
}

/** Tokenizes one JSX element (and its children) starting at `<`. Returns the index after it. */
function tokenizeJsxElement(src: string, start: number, push: Push): number {
  // Script and JSX call each other; past this depth the rest is left as plain text.
  if (jsxNesting >= MAX_JSX_NESTING) {
    push(src.slice(start), 'plain');
    return src.length;
  }
  jsxNesting += 1;
  try {
    return tokenizeJsxElementAt(src, start, push);
  } finally {
    jsxNesting -= 1;
  }
}

/** Deepest JSX-in-script nesting that is still coloured (real code is a handful of levels). */
const MAX_JSX_NESTING = 200;
let jsxNesting = 0;

function tokenizeJsxElementAt(src: string, start: number, push: Push): number {
  let i = start;
  let depth = 0;
  while (i < src.length) {
    // ── a tag: `<name attrs>` / `</name>` / `<name />` / fragments ──
    const closing = src[i + 1] === '/';
    push(closing ? '</' : '<', 'punctuation');
    i += closing ? 2 : 1;
    let j = i;
    while (j < src.length && /[\w$.:-]/.test(src[j]!)) j += 1;
    push(src.slice(i, j), 'tag');
    i = j;
    let selfClosing = false;
    while (i < src.length) {
      const c = src[i]!;
      if (/\s/.test(c)) {
        let k = i + 1;
        while (k < src.length && /\s/.test(src[k]!)) k += 1;
        push(src.slice(i, k), 'plain');
        i = k;
      } else if (c === '/' && src[i + 1] === '>') {
        push('/>', 'punctuation');
        i += 2;
        selfClosing = true;
        break;
      } else if (c === '>') {
        push('>', 'punctuation');
        i += 1;
        break;
      } else if (c === '"' || c === "'") {
        const k = readString(src, i);
        push(src.slice(i, k), 'string');
        i = k;
      } else if (c === '{') {
        push('{', 'punctuation');
        i = tokenizeScript(src, push, true, i + 1, true);
        if (src[i] === '}') {
          push('}', 'punctuation');
          i += 1;
        }
      } else if (/[\w$-]/.test(c)) {
        let k = i + 1;
        while (k < src.length && /[\w$:-]/.test(src[k]!)) k += 1;
        push(src.slice(i, k), 'attr');
        i = k;
      } else {
        push(c, 'punctuation');
        i += 1;
      }
    }
    if (closing) depth -= 1;
    else if (!selfClosing) depth += 1;
    if (depth <= 0) return i;

    // ── children: text, `{expr}`, nested tags ──
    while (i < src.length && src[i] !== '<') {
      if (src[i] === '{') {
        push('{', 'punctuation');
        i = tokenizeScript(src, push, true, i + 1, true);
        if (src[i] === '}') {
          push('}', 'punctuation');
          i += 1;
        }
        continue;
      }
      let k = i;
      while (k < src.length && src[k] !== '<' && src[k] !== '{') k += 1;
      const text = src.slice(i, k);
      // Keep indentation/newlines neutral so blank lines carry no colour.
      const lead = /^\s*/.exec(text)![0];
      const trail = /\s*$/.exec(text.slice(lead.length))![0];
      push(lead, 'plain');
      push(text.slice(lead.length, text.length - trail.length), 'text');
      push(trail, 'plain');
      i = k;
    }
  }
  return i;
}

/* ── CSS ─────────────────────────────────────────────────────────────── */

function tokenizeCss(src: string, push: Push, start = 0, end = src.length): void {
  let i = start;
  let inBlock = 0;
  let inValue = false;
  /** `@media (min-width: 640px)` — feature queries read like declarations. */
  let parens = 0;
  while (i < end) {
    const c = src[i]!;
    const next = src[i + 1];
    if (/\s/.test(c)) {
      let j = i + 1;
      while (j < end && /\s/.test(src[j]!)) j += 1;
      push(src.slice(i, j), 'plain');
      i = j;
      continue;
    }
    if (c === '/' && next === '*') {
      let j = src.indexOf('*/', i + 2);
      j = j === -1 || j > end ? end : j + 2;
      push(src.slice(i, j), 'comment');
      i = j;
      continue;
    }
    if (c === '"' || c === "'") {
      const j = Math.min(readString(src, i), end);
      push(src.slice(i, j), 'string');
      i = j;
      continue;
    }
    if (c === '@') {
      let j = i + 1;
      while (j < end && /[\w-]/.test(src[j]!)) j += 1;
      push(src.slice(i, j), 'keyword');
      i = j;
      continue;
    }
    if (c === '{') {
      inBlock += 1;
      inValue = false;
      push(c, 'punctuation');
      i += 1;
      continue;
    }
    if (c === '}') {
      inBlock = Math.max(0, inBlock - 1);
      inValue = false;
      push(c, 'punctuation');
      i += 1;
      continue;
    }
    if (c === '(' && !inValue) {
      parens += 1;
      push(c, 'punctuation');
      i += 1;
      continue;
    }
    if (c === ')' && parens > 0) {
      parens -= 1;
      inValue = false;
      push(c, 'punctuation');
      i += 1;
      continue;
    }
    if (c === ';') {
      inValue = false;
      push(c, 'punctuation');
      i += 1;
      continue;
    }
    if ((inBlock || parens) && !inValue && /[\w-]/.test(c)) {
      // Declaration property — or a nested selector when no `:` follows on this line.
      let j = i + 1;
      while (j < end && /[\w-]/.test(src[j]!)) j += 1;
      let k = j;
      while (k < end && (src[k] === ' ' || src[k] === '\t')) k += 1;
      if (src[k] === ':') {
        push(src.slice(i, j), 'attr');
        push(src.slice(j, k), 'plain');
        push(':', 'punctuation');
        inValue = true;
        i = k + 1;
        continue;
      }
    }
    if (inValue) {
      if (c === '#' && next && /[\da-fA-F]/.test(next)) {
        let j = i + 1;
        while (j < end && /[\da-fA-F]/.test(src[j]!)) j += 1;
        push(src.slice(i, j), 'number');
        i = j;
        continue;
      }
      if (/\d/.test(c) || ((c === '.' || c === '-') && next && /\d/.test(next))) {
        const m = /^-?(?:\d+\.?\d*|\.\d+)(?:[a-zA-Z%]+)?/.exec(src.slice(i, end));
        const len = m ? m[0].length : 1;
        push(src.slice(i, i + len), 'number');
        i += len;
        continue;
      }
      if (/[A-Za-z_-]/.test(c)) {
        let j = i + 1;
        while (j < end && /[\w-]/.test(src[j]!)) j += 1;
        const word = src.slice(i, j);
        push(word, src[j] === '(' ? 'function' : word.startsWith('--') ? 'variable' : 'builtin');
        i = j;
        continue;
      }
      push(c, 'punctuation');
      i += 1;
      continue;
    }
    // Selector context.
    if (c === ':') {
      let j = i + 1;
      while (j < end && /[\w:-]/.test(src[j]!)) j += 1;
      push(src.slice(i, j), 'keyword');
      i = j;
      continue;
    }
    if (/[\w.#*-]/.test(c)) {
      let j = i + 1;
      while (j < end && /[\w-]/.test(src[j]!)) j += 1;
      push(src.slice(i, j), c === '.' || c === '#' ? 'type' : 'tag');
      i = j;
      continue;
    }
    push(c, 'punctuation');
    i += 1;
  }
}

/* ── HTML ────────────────────────────────────────────────────────────── */

function tokenizeHtml(src: string, push: Push): void {
  let i = 0;
  /** Lowercased once: every <script>/<style> looks its closing tag up here. */
  let lower: string | undefined;
  while (i < src.length) {
    if (src.startsWith('<!--', i)) {
      let j = src.indexOf('-->', i + 4);
      j = j === -1 ? src.length : j + 3;
      push(src.slice(i, j), 'comment');
      i = j;
      continue;
    }
    if (src[i] === '<' && /[A-Za-z/!]/.test(src[i + 1] ?? '')) {
      const closing = src[i + 1] === '/';
      const open = closing ? '</' : src[i + 1] === '!' ? '<!' : '<';
      push(open, 'punctuation');
      i += open.length;
      let j = i;
      while (j < src.length && /[\w:-]/.test(src[j]!)) j += 1;
      const name = src.slice(i, j).toLowerCase();
      push(src.slice(i, j), open === '<!' ? 'keyword' : 'tag');
      i = j;
      while (i < src.length && src[i] !== '>') {
        const c = src[i]!;
        if (/\s/.test(c)) {
          let k = i + 1;
          while (k < src.length && /\s/.test(src[k]!)) k += 1;
          push(src.slice(i, k), 'plain');
          i = k;
        } else if (c === '"' || c === "'") {
          const k = readString(src, i);
          push(src.slice(i, k), 'string');
          i = k;
        } else if (c === '/' || c === '=') {
          push(c, 'punctuation');
          i += 1;
        } else {
          let k = i + 1;
          while (k < src.length && !/[\s=>/"']/.test(src[k]!)) k += 1;
          push(src.slice(i, k), src[i - 1] === '=' ? 'string' : 'attr');
          i = k;
        }
      }
      if (src[i] === '>') {
        push('>', 'punctuation');
        i += 1;
      }
      // Embedded <script> / <style> bodies use their own tokenizer.
      if (!closing && (name === 'script' || name === 'style')) {
        lower ??= src.toLowerCase();
        let end = lower.indexOf(`</${name}`, i);
        if (end === -1) end = src.length;
        if (name === 'style') tokenizeCss(src, push, i, end);
        else tokenizeScript(src.slice(0, end), push, false, i);
        i = end;
      }
      continue;
    }
    let j = i;
    while (j < src.length && src[j] !== '<') j += 1;
    if (j === i) j += 1;
    const text = src.slice(i, j);
    const lead = /^\s*/.exec(text)![0];
    const trail = /\s*$/.exec(text.slice(lead.length))![0];
    push(lead, 'plain');
    push(text.slice(lead.length, text.length - trail.length), 'text');
    push(trail, 'plain');
    i = j;
  }
}

/** Splits a flat token stream into lines (tokens never span a newline afterwards). */
function splitCodeTokensIntoLines(tokens: CodeToken[]): CodeToken[][] {
  const lines: CodeToken[][] = [[]];
  for (const token of tokens) {
    const parts = token.content.split(/\r?\n/);
    parts.forEach((part, index) => {
      if (index > 0) lines.push([]);
      if (part) lines[lines.length - 1]!.push({ ...token, content: part });
    });
  }
  return lines;
}

/**
 * Tokenizes `code` into lines of coloured tokens.
 * @example tokenizeCode("const a = 1;", 'ts') // [[{content:'const',type:'keyword'}, …]]
 */
export function tokenizeCode(code: string, language: CodeLanguage = 'plain'): CodeToken[][] {
  const { tokens, push } = makeCollector();
  switch (language) {
    case 'js':
    case 'ts':
      tokenizeScript(code, push, false);
      break;
    case 'jsx':
    case 'tsx':
      tokenizeScript(code, push, true);
      break;
    case 'css':
      tokenizeCss(code, push);
      break;
    case 'html':
      tokenizeHtml(code, push);
      break;
    default:
      push(code, 'plain');
  }
  return splitCodeTokensIntoLines(tokens);
}
