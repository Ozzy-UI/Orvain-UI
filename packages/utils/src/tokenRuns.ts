/**
 * Splits composer text into plain runs and tinted token runs, for the mirror
 * layer drawn behind a transparent-text `<textarea>` (MessageComposer
 * `mentions`). Shared by the React and Vue `TokenMirror`.
 */

/** One run of the mirrored text: plain, or a token to tint. */
export interface TokenRun {
  text: string;
  token: boolean;
}

/**
 * Splits `text` into plain runs and `<prefix>Name` token runs for the names
 * given. Longer names win over their prefixes ("@Ann Lee" before "@Ann").
 * With no names the whole text is one plain run.
 */
export function splitTokenRuns(text: string, names: readonly string[], prefix = '@'): TokenRun[] {
  const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const escaped = names
    .filter(Boolean)
    .slice()
    .sort((a, b) => b.length - a.length)
    .map(escape);
  if (escaped.length === 0) return [{ text, token: false }];
  const re = new RegExp(`${escape(prefix)}(?:${escaped.join('|')})`, 'g');
  const out: TokenRun[] = [];
  let last = 0;
  for (let m = re.exec(text); m; m = re.exec(text)) {
    if (m.index > last) out.push({ text: text.slice(last, m.index), token: false });
    out.push({ text: m[0], token: true });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ text: text.slice(last), token: false });
  return out;
}
