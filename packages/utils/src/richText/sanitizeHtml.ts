/**
 * Allow-list sanitising for editors built on the browser's own editing commands
 * (`RichEditor`): what they load, what is pasted or dropped into them and what
 * they report. `TextAreaWithToolbar` doesn't need it: it rebuilds its markup
 * from its own document model.
 */
import { isEditorTokenColor } from './templateFields';

/** Tags the editing commands and document-style content use. Everything else is unwrapped to its text. */
const ALLOWED_TAGS = new Set([
  'p', 'div', 'br', 'span', 'hr',
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'b', 'strong', 'i', 'em', 'u', 's', 'strike', 'del', 'ins', 'mark', 'sub', 'sup', 'small', 'kbd', 'font',
  'ul', 'ol', 'li',
  'blockquote', 'cite', 'pre', 'code',
  'a',
]);

/** Inline style properties kept (font, colour, alignment, decoration); any other declaration goes. */
const ALLOWED_STYLES = new Set([
  'color', 'background-color', 'font-family', 'font-size', 'font-weight', 'font-style',
  'text-decoration', 'text-decoration-line', 'text-align',
]);

/** Elements dropped with everything inside them, never unwrapped. */
const DROPPED_TAGS = new Set([
  'script', 'style', 'template', 'iframe', 'frame', 'frameset', 'object', 'embed',
  'noscript', 'svg', 'math', 'link', 'meta', 'base', 'head', 'title', 'textarea', 'select',
]);

/** URL schemes a link may use. Relative links (`/docs`, `#top`, `page.html`) are allowed too. */
const SAFE_SCHEMES = new Set(['http:', 'https:', 'mailto:', 'tel:']);

/**
 * The link as given when it is safe to put in an `href`, else `null`: `http`, `https`,
 * `mailto`, `tel` or a relative URL. Rejects `javascript:`, `data:`, `vbscript:` and
 * the tricks used to hide them (control characters, whitespace, entities).
 */
export function safeLinkHref(url: string | null | undefined): string | null {
  if (url == null) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  // Browsers ignore tabs, newlines and other control characters inside a scheme
  // (`java\tscript:`), so judge the URL with them removed.
  // eslint-disable-next-line no-control-regex
  const compact = trimmed.replace(/[\u0000- \u007f-\u009f]/g, '');
  const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(compact);
  if (!scheme) {
    // No scheme: relative, unless it is protocol-relative to another host.
    return /^[\\/]{2}/.test(compact) ? null : trimmed;
  }
  return SAFE_SCHEMES.has(scheme[1]!.toLowerCase() + ':') ? trimmed : null;
}

/** Strips tags without a DOM (server rendering): the text only, escaped. */
function textOnly(html: string): string {
  return html
    .replace(/<(script|style)[\s\S]*?<\/\1\s*>/gi, '')
    .replace(/<[^>]*>/g, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/** A style value that can't load or run anything. */
const SAFE_STYLE_VALUE = /^[\w\s#%.,'"()-]*$/;

/** A `font-family` that is one typography font token. */
const FONT_TOKEN = /^var\(\s*--orvain-typography-font-family-(primary|secondary|mono)\s*\)$/i;

function cleanStyle(style: string): string {
  return style
    .split(';')
    .map((d) => d.split(':'))
    .filter(([prop, ...rest]) => {
      const name = prop?.trim().toLowerCase() ?? '';
      const value = rest.join(':').trim();
      if (!ALLOWED_STYLES.has(name) || !value || !SAFE_STYLE_VALUE.test(value)) return false;
      // A font token (the font menu's Fraunces and JetBrains Mono) is the one `var()` kept.
      if (name === 'font-family' && FONT_TOKEN.test(value)) return true;
      return !/url|expression|var\s*\(/i.test(value);
    })
    .map(([prop, ...rest]) => `${prop!.trim().toLowerCase()}: ${rest.join(':').trim()}`)
    .join('; ');
}

/** The attributes an allowed element keeps: text direction and language, safe inline
 *  styles, the legacy `<font>` colour / face / size, list checkmarks and `_blank` links. */
function keptAttributes(el: Element, tag: string): [string, string][] {
  const kept: [string, string][] = [];
  const dir = el.getAttribute('dir')?.toLowerCase();
  if (dir === 'ltr' || dir === 'rtl' || dir === 'auto') kept.push(['dir', dir]);
  const lang = el.getAttribute('lang');
  if (lang && /^[a-z]{2,3}(-[a-z0-9]{2,8})*$/i.test(lang)) kept.push(['lang', lang]);
  const style = cleanStyle(el.getAttribute('style') ?? '');
  if (style) kept.push(['style', style]);
  if (tag === 'font') {
    const color = el.getAttribute('color');
    if (color && /^(#[0-9a-f]{3,8}|[a-z]+)$/i.test(color)) kept.push(['color', color]);
    const face = el.getAttribute('face');
    if (face && /^[\w\s,'"-]+$/.test(face)) kept.push(['face', face]);
    const size = el.getAttribute('size');
    if (size && /^[1-7]$/.test(size)) kept.push(['size', size]);
  }
  if (tag === 'ul' && el.hasAttribute('data-checklist')) kept.push(['data-checklist', '']);
  if (tag === 'li' && el.hasAttribute('data-checked')) kept.push(['data-checked', '']);
  // The editor blocks' mentions and callouts (see documentEditor.ts).
  const mention = el.getAttribute('data-mention');
  if (tag === 'span' && mention && /^[\w-]{1,64}$/.test(mention)) kept.push(['data-mention', mention]);
  // RichEditor's template fields and token text colours (see templateFields.ts).
  const field = el.getAttribute('data-field');
  if (tag === 'span' && field && /^[\w-]{1,64}$/.test(field)) {
    kept.push(['data-field', field]);
    const ph = el.getAttribute('data-placeholder');
    if (ph && ph.length <= 200) kept.push(['data-placeholder', ph]);
  }
  const color = el.getAttribute('data-color');
  if (tag === 'span' && isEditorTokenColor(color)) kept.push(['data-color', color]);
  const callout = el.getAttribute('data-callout');
  if (tag === 'div' && (callout === 'tip' || callout === 'note')) kept.push(['data-callout', callout]);
  if (tag === 'a' && el.getAttribute('target') === '_blank') kept.push(['target', '_blank']);
  return kept;
}

function clean(node: Node, doc: Document): void {
  for (const child of Array.from(node.childNodes)) {
    if (child.nodeType === 3) continue; // text
    if (child.nodeType !== 1) {
      child.remove(); // comments, processing instructions
      continue;
    }
    const el = child as Element;
    const tag = el.localName;
    if (DROPPED_TAGS.has(tag)) {
      el.remove();
      continue;
    }
    if (!ALLOWED_TAGS.has(tag)) {
      // Keep the words, lose the element (and its attributes).
      clean(el, doc);
      el.replaceWith(...Array.from(el.childNodes));
      continue;
    }
    const href = tag === 'a' ? safeLinkHref(el.getAttribute('href')) : null;
    const kept = keptAttributes(el, tag);
    for (const attr of Array.from(el.attributes)) el.removeAttribute(attr.name);
    if (tag === 'a') {
      if (href == null) {
        clean(el, doc);
        el.replaceWith(...Array.from(el.childNodes));
        continue;
      }
      el.setAttribute('href', href);
      el.setAttribute('rel', 'noopener noreferrer nofollow');
    }
    for (const [name, value] of kept) el.setAttribute(name, value);
    clean(el, doc);
  }
}

/**
 * Cleans an HTML string to the editor allow-list: headings, formatting, lists and
 * checklists, quotes (with a `<cite>` credit), mentions and callouts, template fields and token colours, code, keyboard keys and links with a safe `href`, plus text
 * direction and inline font, colour and alignment styles. Scripts, `<style>`, event
 * handlers, classes, images, frames, unsafe links and any style that could load
 * something are removed; unknown elements keep their text. Without a DOM it
 * returns the escaped text.
 */
export function sanitizeEditorHtml(html: string | null | undefined): string {
  if (!html) return '';
  if (typeof document === 'undefined' || typeof DOMParser === 'undefined') return textOnly(html);
  // An inert document: nothing in it loads or runs while it is parsed.
  const doc = new DOMParser().parseFromString(`<!doctype html><body>${html}`, 'text/html');
  clean(doc.body, doc);
  return doc.body.innerHTML;
}

/**
 * Inserts what was pasted or dropped into a `contenteditable` editor, cleaned first:
 * the HTML through {@link sanitizeEditorHtml}, else the plain text. Call it from the
 * `paste` / `drop` handler and cancel the event (files and other data are ignored).
 * A drop moves the caret to the drop point first.
 */
export function insertEditorTransfer(data: DataTransfer | null, dropPoint?: { x: number; y: number }): void {
  if (!data || typeof document === 'undefined') return;
  if (dropPoint) placeCaretAt(dropPoint.x, dropPoint.y);
  const html = data.getData('text/html');
  if (html) {
    const safe = sanitizeEditorHtml(html);
    if (safe) document.execCommand('insertHTML', false, safe);
    return;
  }
  const text = data.getData('text/plain');
  if (text) document.execCommand('insertText', false, text);
}

function placeCaretAt(x: number, y: number): void {
  const doc = document as Document & {
    caretPositionFromPoint?: (x: number, y: number) => { offsetNode: Node; offset: number } | null;
    caretRangeFromPoint?: (x: number, y: number) => Range | null;
  };
  const pos = doc.caretPositionFromPoint?.(x, y);
  let range: Range | null;
  if (pos) {
    range = doc.createRange();
    range.setStart(pos.offsetNode, pos.offset);
  } else {
    range = doc.caretRangeFromPoint?.(x, y) ?? null;
  }
  if (!range) return;
  range.collapse(true);
  const sel = doc.getSelection();
  sel?.removeAllRanges();
  sel?.addRange(range);
}
