/**
 * The Prompt library block's model: saved prompts whose templates carry
 * blanks to fill, how a search narrows them into category groups, and how a
 * filled template turns back into the question that is sent.
 *
 * A blank is written `{label}` or `{label|suggestion}` inside the template:
 * "Show the tokens I'd change to make {component|the button} match
 * {brand colour|#0f766e}". The label is what the empty blank shows; the
 * suggestion is optional example text for the consumer's own use.
 */

/** A saved prompt. */
export interface PromptLibraryPrompt {
  /** Stable id. */
  key: string;
  /** Group it is listed under ("Review"). */
  category: string;
  /** Name in the list and on the composer's chip ("Theme a component"). */
  title: string;
  /** One line under the title ("The tokens to change, light and dark"). */
  description?: string | undefined;
  /** The prompt text; `{label}` or `{label|suggestion}` marks a blank. */
  template: string;
}

/** A run of a template: plain text, or a blank to fill. */
export type PromptTemplatePart =
  | { kind: 'text'; text: string }
  | { kind: 'blank'; label: string; suggestion?: string | undefined };

/** A category and the prompts listed under it, in order. */
export interface PromptLibraryGroup {
  category: string;
  prompts: PromptLibraryPrompt[];
}

/** Splits a template into text and blanks. */
export function parsePromptTemplate(template: string): PromptTemplatePart[] {
  return template
    .split(/(\{[^{}]+\})/)
    .filter(Boolean)
    .map((run): PromptTemplatePart => {
      if (run[0] !== '{' || run[run.length - 1] !== '}') return { kind: 'text', text: run };
      const [label = '', suggestion] = run.slice(1, -1).split('|');
      return suggestion ? { kind: 'blank', label: label.trim(), suggestion: suggestion.trim() } : { kind: 'blank', label: label.trim() };
    });
}

/** How many blanks a template has. */
export function promptBlankCount(template: string): number {
  return parsePromptTemplate(template).filter((p) => p.kind === 'blank').length;
}

/** The categories in the order they first appear. */
export function promptCategories(prompts: readonly PromptLibraryPrompt[]): string[] {
  return [...new Set(prompts.map((p) => p.category))];
}

/**
 * The prompts that match a search, grouped by category (categories in the
 * order they first appear, prompts in their own order). A prompt matches when
 * its title, description, category or template contains the query, ignoring
 * case. An empty query keeps every prompt.
 */
export function filterPromptLibrary(prompts: readonly PromptLibraryPrompt[], query: string): PromptLibraryGroup[] {
  const q = query.trim().toLowerCase();
  const hits = prompts.filter(
    (p) => !q || `${p.title} ${p.description ?? ''} ${p.category} ${p.template}`.toLowerCase().includes(q),
  );
  return promptCategories(prompts)
    .map((category) => ({ category, prompts: hits.filter((p) => p.category === category) }))
    .filter((g) => g.prompts.length > 0);
}

/** The title split around the first match of the query, for drawing the match in bold. */
export function promptTitleMatch(title: string, query: string): [before: string, match: string, after: string] | null {
  const q = query.trim().toLowerCase();
  const i = q ? title.toLowerCase().indexOf(q) : -1;
  return i < 0 ? null : [title.slice(0, i), title.slice(i, i + q.length), title.slice(i + q.length)];
}

/**
 * The text a filled template sends: each blank becomes its value, trimmed,
 * or `[label]` while it is still empty (so the question still reads and the
 * reader can see what was left out).
 */
export function composePromptTemplate(parts: readonly PromptTemplatePart[], values: readonly string[]): string {
  let i = 0;
  return parts
    .map((p) => {
      if (p.kind === 'text') return p.text;
      const v = (values[i++] ?? '').trim();
      return v || `[${p.label}]`;
    })
    .join('');
}
