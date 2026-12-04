/**
 * Framework-free helpers of the select-only combobox (APG): which row a typed
 * letter or word jumps to. It draws nothing; React and Vue render from it.
 */

/**
 * The row type-ahead lands on: the first label starting with `typed`
 * (case-insensitive), looking from the row after `current` for a single letter
 * (so the same letter walks through the rows that share it) and from `current`
 * itself for a longer word. Wraps around; -1 when nothing starts that way.
 */
export function comboTypeAhead(labels: readonly string[], current: number, typed: string): number {
  const t = typed.toLowerCase();
  const n = labels.length;
  if (!t || !n) return -1;
  for (let k = 1; k <= n; k++) {
    const j = (current + (t.length > 1 ? k - 1 : k) + n) % n;
    if ((labels[j] as string).toLowerCase().startsWith(t)) return j;
  }
  return -1;
}
