/**
 * State and maths of the selectable-chips blocks: a single-choice Size group
 * (with "Any"), a multi-choice Teams group, a demo kit the counts are read
 * from, the result count, the keyboard model of the radio group and the
 * undoable Clear all. Framework-free and markup-free.
 */
import { filterSeeded } from './index';

export const SELECTABLE_ANY = 'Any';
export const SELECTABLE_SIZES = ['XS', 'S', 'M', 'L', 'XL'] as const;
export const SELECTABLE_TEAMS = ['Design', 'Engineering', 'Marketing', 'Sales', 'Support', 'Finance', 'Operations'] as const;
/** The long wording of a few teams, for the long-text demo. */
export const SELECTABLE_TEAM_LONG: Readonly<Record<string, string>> = {
  Engineering: 'Engineering and platform',
  Operations: 'Operations and workplace',
  Marketing: 'Marketing and communications',
};

export interface SelectableItem {
  size: string;
  team: string;
}

export interface SelectableState {
  /** One of the sizes or `SELECTABLE_ANY`. */
  size: string;
  teams: string[];
}

/** The demo state every block starts from: size M, Design and Support. */
export const SELECTABLE_INITIAL: Readonly<SelectableState> = { size: 'M', teams: ['Design', 'Support'] };

/** 340 demo items with a fixed spread of sizes and teams: the same every time. */
export function createSelectableKit(): SelectableItem[] {
  const rnd = filterSeeded(99);
  const weighted = <T,>(pairs: ReadonlyArray<readonly [T, number]>): T => {
    let r = rnd() * pairs.reduce((s, p) => s + p[1], 0);
    for (const [value, weight] of pairs) {
      r -= weight;
      if (r <= 0) return value;
    }
    return (pairs[0] as readonly [T, number])[0];
  };
  return Array.from({ length: 340 }, () => ({
    size: weighted<string>([['XS', 6], ['S', 18], ['M', 30], ['L', 26], ['XL', 12]]),
    team: weighted<string>([['Design', 14], ['Engineering', 30], ['Marketing', 12], ['Sales', 16], ['Support', 14], ['Finance', 6], ['Operations', 0.6]]),
  }));
}

/** Items of a size (or any size when `size` is null) in any of the teams (any team when none). */
export function selectableCount(kit: readonly SelectableItem[], size: string | null, teams: readonly string[]): number {
  return kit.filter((k) => (!size || k.size === size) && (!teams.length || teams.includes(k.team))).length;
}

const sizeOf = (state: SelectableState): string | null => (state.size === SELECTABLE_ANY ? null : state.size);

/** The number of results the current choices leave. */
export function selectableResults(kit: readonly SelectableItem[], state: SelectableState): number {
  return selectableCount(kit, sizeOf(state), state.teams);
}

/** How many choices are made: the size (unless Any) plus the teams. */
export function selectableActive(state: SelectableState): number {
  return (state.size === SELECTABLE_ANY ? 0 : 1) + state.teams.length;
}

/** What a size chip would show if it were picked, with the teams as they are. */
export function selectableSizeCount(kit: readonly SelectableItem[], state: SelectableState, size: string): number {
  return selectableCount(kit, size === SELECTABLE_ANY ? null : size, state.teams);
}

/** What a team chip would show with the current size. `adds` is true when picking it widens the teams (shown as "+12"). */
export function selectableTeamCount(kit: readonly SelectableItem[], state: SelectableState, team: string): { count: number; adds: boolean } {
  return { count: selectableCount(kit, sizeOf(state), [team]), adds: state.teams.length > 0 && !state.teams.includes(team) };
}

export function selectableToggleTeam(state: SelectableState, team: string): SelectableState {
  return { ...state, teams: state.teams.includes(team) ? state.teams.filter((t) => t !== team) : [...state.teams, team] };
}

export function selectableClear(): SelectableState {
  return { size: SELECTABLE_ANY, teams: [] };
}

/**
 * Radio group keys (APG): arrows move and select, wrapping; Home and End jump.
 * Returns the size to select, or null when the key is not one the group handles.
 */
export function selectableMoveSize(sizes: readonly string[], current: string, key: string): string | null {
  const step = ({ ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 } as Record<string, number>)[key];
  if (key === 'Home') return sizes[0] ?? null;
  if (key === 'End') return sizes[sizes.length - 1] ?? null;
  if (!step) return null;
  const i = sizes.indexOf(current);
  return sizes[(i + step + sizes.length) % sizes.length] ?? null;
}

