/**
 * The model behind SettingsPanelBlock and SettingsDraftBlock (React and Vue): the
 * sections, rows and values go in as data, and these helpers answer the questions
 * both looks ask of them (which rows show, what changed, what a folded header says,
 * where an arrow key lands). No framework code lives here.
 */
import { keyToMove, moveIndex } from '../listNavigation';

export type SettingsValue = string | boolean;
export type SettingsValues = Record<string, SettingsValue>;

export interface SettingsOption {
  value: string;
  label: string;
  /** Quiet text at the end of the option, e.g. a UTC offset. */
  sub?: string;
}

interface SettingsRowBase {
  /** Key of the value in `values`. */
  key: string;
  label: string;
  /** Second line under the label (switch rows). */
  description?: string;
  /** Row only shows while this returns true (e.g. the digest day, once the digest is on). */
  showIf?: (values: SettingsValues) => boolean;
}

/** A value that opens into a field: Enter saves, Esc cancels. */
export interface SettingsTextRow extends SettingsRowBase {
  type: 'text';
  inputType?: 'text' | 'email';
  /** Returns a message when the text is not allowed, else an empty string. */
  validate?: (text: string) => string;
  /** How the value reads in the row and in a "was …" line. */
  format?: (text: string) => string;
}

/** A value picked from a listbox. */
export interface SettingsSelectRow extends SettingsRowBase {
  type: 'select';
  options: SettingsOption[];
}

export interface SettingsSwitchRow extends SettingsRowBase {
  type: 'switch';
  /** How the state reads in a "was …" line. Default on / off. */
  format?: (on: boolean) => string;
}

/** A read-only line. */
export interface SettingsStaticRow extends SettingsRowBase {
  type: 'static';
  value: string;
}

export type SettingsRow = SettingsTextRow | SettingsSelectRow | SettingsSwitchRow | SettingsStaticRow;

export interface SettingsSummaryContext {
  values: SettingsValues;
  /** Sessions still signed in. */
  sessionCount: number;
}

/** A section; `Icon` is the icon type of the framework package (`IconSource`). */
export interface SettingsPanelSectionOf<Icon> {
  key: string;
  icon: Icon;
  title: string;
  /** Under the title while the section is open (Refined) and, without `summary`, always. */
  note?: string;
  rows: SettingsRow[];
  /** What the folded header says, built from the values (the draft, in the draft look). */
  summary?: (context: SettingsSummaryContext) => string;
  /** The sessions list goes under the rows of this section. */
  sessions?: boolean;
  /** A quiet line under the section's card. */
  footnote?: string;
}

export interface SettingsSessionOf<Icon> {
  id: string;
  device: string;
  /** Where and with what, e.g. "Safari · London". */
  where: string;
  /** When it was last used, e.g. "2 hours ago". */
  when: string;
  icon: Icon;
  /** The device you are on: it has no sign-out. */
  current?: boolean;
}

export function rowVisible(row: SettingsRow, values: SettingsValues): boolean {
  return row.showIf ? row.showIf(values) : true;
}

/** Keys whose value differs between the saved and the draft values. */
export function changedKeys(saved: SettingsValues, draft: SettingsValues): string[] {
  return Object.keys(draft).filter((key) => draft[key] !== saved[key]);
}

/** How many rows of the section changed. */
export function sectionChangedCount(
  section: { rows: SettingsRow[] },
  saved: SettingsValues,
  draft: SettingsValues,
): number {
  return section.rows.filter((row) => row.type !== 'static' && draft[row.key] !== saved[row.key]).length;
}

/** The value as a person reads it (a select shows its label and, in brackets, its sub text; a switch on / off). */
export function displayValue(row: SettingsRow, value: SettingsValue | undefined, onOff: (on: boolean) => string): string {
  if (row.type === 'static') return row.value;
  if (row.type === 'switch') return row.format ? row.format(value === true) : onOff(value === true);
  const text = typeof value === 'string' ? value : '';
  if (row.type === 'select') {
    const option = row.options.find((o) => o.value === text);
    return option ? (option.sub ? `${option.label} (${option.sub})` : option.label) : text;
  }
  return row.format ? row.format(text) : text;
}

/** The message that stops a text row from saving, or an empty string. */
export function validateText(row: SettingsRow, text: string): string {
  return row.type === 'text' && row.validate ? row.validate(text) : '';
}

/**
 * Index an arrow / Home / End key lands on between accordion headers (APG),
 * wrapping at the ends; null when the key is not navigation.
 */
export function headerTarget(key: string, current: number, count: number): number | null {
  const move = keyToMove(key, 'vertical', false, true);
  if (!move || count <= 0) return null;
  return moveIndex(move, current, count, () => false, true);
}

export type ListboxKeyResult =
  | { type: 'active'; index: number }
  | { type: 'pick' }
  | { type: 'close'; refocus: boolean }
  | null;

/**
 * What a key does in a select-only listbox (APG): arrows, Home and End move,
 * Enter and Space pick, Escape and Tab close, a letter jumps to the next label
 * that starts with it.
 */
export function listboxKey(key: string, active: number, labels: string[]): ListboxKeyResult {
  const count = labels.length;
  if (key === 'ArrowDown') return { type: 'active', index: Math.min(count - 1, active + 1) };
  if (key === 'ArrowUp') return { type: 'active', index: Math.max(0, active - 1) };
  if (key === 'Home') return { type: 'active', index: 0 };
  if (key === 'End') return { type: 'active', index: count - 1 };
  if (key === 'Enter' || key === ' ') return { type: 'pick' };
  if (key === 'Escape') return { type: 'close', refocus: true };
  if (key === 'Tab') return { type: 'close', refocus: false };
  if (key.length === 1) {
    const k = key.toLowerCase();
    const after = labels.findIndex((l, i) => i > active && l.toLowerCase().startsWith(k));
    const found = after >= 0 ? after : labels.findIndex((l) => l.toLowerCase().startsWith(k));
    return found >= 0 ? { type: 'active', index: found } : null;
  }
  return null;
}

/** Marks where a count goes when a message is split around it (see `splitAround`). */
export const COUNT_MARK = '⁣';

/** `"2 unsaved changes"` built with `COUNT_MARK` for the number → text before and after it. */
export function splitAround(text: string, mark: string = COUNT_MARK): [string, string] {
  const i = text.indexOf(mark);
  return i < 0 ? [text, ''] : [text.slice(0, i), text.slice(i + mark.length)];
}
