/**
 * The rules of the text-area blocks' field: where the mentions and slash
 * commands are, what the caret is typing, what Backspace removes, the counter,
 * and the height a growing textarea takes. Pure functions (plus one DOM
 * measuring helper); no framework imports.
 */

/** A person that can be tagged. */
export interface TaPerson {
  id: string;
  /** Full name, the text of the mention ("Michael Scott"). */
  name: string;
  /** First name, for "Notifies Michael and Pam". */
  first: string;
  role: string;
  online: boolean;
  /** Photo URL; a letter shows without one. */
  photo?: string | undefined;
  /** Tint behind the photo, 0–6. */
  tone?: number | undefined;
}

/** A slash command of the prompt field. */
export interface TaCommand {
  id: string;
  name: string;
  hint: string;
  /** Glyph name of the kit. */
  glyph: string;
}

/** A run of the text, drawn behind the textarea: plain, a mention, or a slash command. */
export interface TaSegment {
  text: string;
  kind: 'text' | 'mention' | 'command';
}

export interface TaTrigger {
  kind: '@' | '/';
  query: string;
  /** Index of the `@` or `/`. */
  start: number;
  /** Caret index. */
  end: number;
}

/** Splits `value` into plain text, the mentions of `people` and leading `/command` words. */
export function taSegments(value: string, mentions: readonly TaPerson[], commands: readonly TaCommand[] = []): TaSegment[] {
  const ranges: [number, number, TaSegment['kind']][] = [];
  for (const p of mentions) {
    const t = '@' + p.name;
    let i = value.indexOf(t);
    while (i >= 0) {
      ranges.push([i, i + t.length, 'mention']);
      i = value.indexOf(t, i + t.length);
    }
  }
  for (const c of commands) {
    const re = new RegExp('(^|\\n)(/' + c.id + ')(?=\\s|$)', 'g');
    let m: RegExpExecArray | null;
    while ((m = re.exec(value))) {
      const s = m.index + (m[1]?.length ?? 0);
      ranges.push([s, s + (m[2]?.length ?? 0), 'command']);
    }
  }
  ranges.sort((a, b) => a[0] - b[0]);
  const out: TaSegment[] = [];
  let at = 0;
  for (const [s, e, kind] of ranges) {
    if (s < at) continue;
    if (s > at) out.push({ text: value.slice(at, s), kind: 'text' });
    out.push({ text: value.slice(s, e), kind });
    at = e;
  }
  if (at < value.length) out.push({ text: value.slice(at), kind: 'text' });
  return out;
}

/** What the caret is typing: an `@name` (people) or a `/command` at the start of a line. */
export function taFindTrigger(value: string, caret: number, opts: { people?: boolean; commands?: boolean }): TaTrigger | null {
  const before = value.slice(0, caret);
  if (opts.people) {
    const m = before.match(/(^|[\s(])@([^\s@]{0,24}(?: [^\s@]{0,24})?)$/);
    if (m) return { kind: '@', query: m[2] ?? '', start: caret - (m[2]?.length ?? 0) - 1, end: caret };
  }
  if (opts.commands) {
    const m = before.match(/(^|\n)\/([a-z]{0,16})$/i);
    if (m) return { kind: '/', query: m[2] ?? '', start: caret - (m[2]?.length ?? 0) - 1, end: caret };
  }
  return null;
}

export function taFilterPeople(people: readonly TaPerson[], query: string): TaPerson[] {
  const q = query.toLowerCase();
  return people.filter((p) => !q || p.name.toLowerCase().startsWith(q) || p.name.toLowerCase().split(/[\s-]/).some((w) => w.startsWith(q)));
}

export function taFilterCommands(commands: readonly TaCommand[], query: string): TaCommand[] {
  const q = query.toLowerCase();
  return commands.filter((c) => c.id.startsWith(q) || c.name.toLowerCase().startsWith(q));
}

/** The token that ends right at the caret, which one Backspace removes whole. */
export function taTokenBeforeCaret(
  value: string,
  caret: number,
  mentions: readonly TaPerson[],
  commands: readonly TaCommand[] = [],
): { from: number; to: number; label: string; person?: TaPerson } | null {
  const before = value.slice(0, caret);
  for (const p of mentions) {
    const t = '@' + p.name;
    // The pick leaves "@Name " with a space after it: one Backspace takes both.
    if (before.endsWith(t + ' ')) return { from: caret - t.length - 1, to: caret, label: p.name, person: p };
    if (before.endsWith(t)) return { from: caret - t.length, to: caret, label: p.name, person: p };
  }
  const m = before.match(/(^|\n)(\/[a-z]+) $/);
  if (m && commands.some((c) => '/' + c.id === m[2])) return { from: caret - (m[2]?.length ?? 0) - 1, to: caret, label: m[2] ?? '' };
  return null;
}

/** Mentions still present in the text, in order of first appearance. */
export function taLiveMentions(value: string, mentions: readonly TaPerson[]): TaPerson[] {
  return mentions
    .filter((p) => value.includes('@' + p.name))
    .sort((a, b) => value.indexOf('@' + a.name) - value.indexOf('@' + b.name));
}

export interface TaCounter {
  text: string;
  warn: boolean;
  over: boolean;
  hidden: boolean;
}

/** "212 / 280", amber from 90%, "12 over" past the limit; hidden until `showFrom` (0–1) of the limit. */
export function taCounter(length: number, max: number, showFrom = 0): TaCounter {
  const over = length > max;
  return {
    text: over ? `${(length - max).toLocaleString('en-US')} over` : `${length.toLocaleString('en-US')} / ${max.toLocaleString('en-US')}`,
    warn: length >= max * 0.9 && !over,
    over,
    hidden: length < max * showFrom,
  };
}

/** Code points in the text, so an emoji counts once. */
export const taLength = (s: string) => [...s].length;

/** Caret position (px, relative to `anchor`) of `pos` in a textarea, measured on an invisible mirror of the same text. */
export function taCaretXY(ta: HTMLTextAreaElement, mirror: HTMLElement, anchor: HTMLElement, pos: number): { x: number; y: number; h: number } {
  mirror.style.width = `${ta.clientWidth}px`;
  mirror.textContent = '';
  mirror.append(document.createTextNode(ta.value.slice(0, pos)));
  const mark = document.createElement('span');
  mark.textContent = '​';
  mirror.append(mark);
  const ar = anchor.getBoundingClientRect();
  const r = mark.getBoundingClientRect();
  const lh = parseFloat(getComputedStyle(ta).lineHeight) || 22;
  return { x: r.left - ar.left, y: r.top - ar.top - ta.scrollTop, h: lh };
}

/** The height a growing textarea takes: `min`–`max` lines, scrolling beyond. `meter` is an invisible textarea of the same width. */
export function taGrow(ta: HTMLTextAreaElement, meter: HTMLTextAreaElement, minLines: number, maxLines: number) {
  const lh = parseFloat(getComputedStyle(ta).lineHeight) || 22;
  meter.style.width = `${ta.offsetWidth}px`;
  meter.value = ta.value || ' ';
  const sh = meter.scrollHeight;
  const max = lh * maxLines;
  const over = sh > max + 1;
  const height = Math.max(lh * minLines, Math.min(sh, max));
  return { height, over, multi: sh > lh * 1.5 };
}

/** Where the caret popover sits: above the caret when there is room, else below; full width in a narrow block. */
export function taPlacePopover(opts: { anchorWidth: number; popWidth: number; popHeight: number; caret: { x: number; y: number; h: number }; roomAbove: number; narrow?: boolean }) {
  const { anchorWidth, popWidth, popHeight, caret, roomAbove } = opts;
  const dock = !!opts.narrow || anchorWidth < 440;
  const up = roomAbove > popHeight + 12;
  const left = dock ? 0 : Math.max(0, Math.min(caret.x - 16, anchorWidth - popWidth));
  const top = up ? caret.y - popHeight - 8 : caret.y + caret.h + 8;
  return { dock, up, left, top };
}
