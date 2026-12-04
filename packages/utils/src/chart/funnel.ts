/**
 * Maths of a funnel: what each step keeps of the first step and of the step
 * before it. Shared by the React and Vue FunnelChart.
 */

/** One step's figures. */
export interface FunnelStepStats {
  /** The step's value as a 0–1 share of the first step (0 when the first step is 0). */
  share: number;
  /** The step's value as a 0–1 share of the step before (`null` for the first step, 0 when that one is 0). */
  conversion: number | null;
  /** How much the step lost against the step before (`null` for the first step, never below 0). */
  lost: number | null;
}

export interface FunnelStats {
  steps: FunnelStepStats[];
  /** Index of the step that follows the biggest drop (the lowest conversion; the first on a tie), or `null` when no step loses anything. */
  biggestDrop: number | null;
}

const finite = (value: number) => (Number.isFinite(value) ? Math.max(0, value) : 0);

/** Share, conversion and loss of every step, and where the biggest drop is. */
export function funnelStats(values: readonly number[]): FunnelStats {
  const first = values.length ? finite(values[0]!) : 0;
  let biggestDrop: number | null = null;
  let lowest = 1;
  const steps = values.map((raw, i): FunnelStepStats => {
    const value = finite(raw);
    const share = first ? Math.min(value / first, 1) : 0;
    if (i === 0) return { share, conversion: null, lost: null };
    const before = finite(values[i - 1]!);
    const conversion = before ? Math.min(value / before, 1) : 0;
    if (before && conversion < lowest) {
      lowest = conversion;
      biggestDrop = i;
    }
    return { share, conversion, lost: Math.max(before - value, 0) };
  });
  return { steps, biggestDrop };
}

/**
 * A 0–1 share as a percentage: whole numbers, one decimal under 10% ("62%",
 * "4.7%"), so small steps do not all read "0%".
 */
export function funnelPercent(ratio: number): string {
  const percent = ratio * 100;
  return `${percent < 10 ? Math.round(percent * 10) / 10 : Math.round(percent)}%`;
}
