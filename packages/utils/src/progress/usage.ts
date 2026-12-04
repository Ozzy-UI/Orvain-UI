import { clamp } from '../helpers';
import { createProgressStore, PROGRESS_LOCALE, type ProgressStore, type ProgressTranslate } from './core';

/* Usage against a target: one bar and one target line (Refined), where you'll land by renewal, every meter at once. State and maths only. */

export interface UsageTargetMeter {
  key: string;
  /** The meter's name ("Seats"). */
  title: string;
  /** Glyph of the meter in the stacked look (a progress glyph name). */
  icon?: string;
  used: number;
  total: number;
  /** The target. */
  goal: number;
  /** The step the target moves by. */
  step: number;
  /** Used at the same point last period (for the change line). */
  prev: number;
  /** After the figure: " seats". */
  unit: string;
  /** After a short figure: " GB" (empty for seats and calls). */
  shortUnit?: string;
  /** How figures are written: plain, thousands as 61k, or grouped digits. Default plain. */
  format?: string;
}

/** A figure written the way its meter writes figures. */
export const usageFigure = (m: UsageTargetMeter, v: number) => (m.format === 'k' ? `${v / 1000}k` : m.format === 'grouped' ? v.toLocaleString(PROGRESS_LOCALE) : `${v}`);
const usageShortUnit = (m: UsageTargetMeter) => m.shortUnit ?? '';
/** A figure with its short unit ("61k GB"). */
export const usageShort = (m: UsageTargetMeter, v: number) => `${usageFigure(m, v)}${usageShortUnit(m)}`;

/** Where used stands against the target, as a sentence. */
export function usageStatus(t: ProgressTranslate, m: UsageTargetMeter, goal: number) {
  if (m.used > goal) return t('data.progress.usage.over', { amount: usageShort(m, m.used - goal) });
  if (m.used === goal) return t('data.progress.usage.onTarget');
  return t('data.progress.usage.under', { amount: usageShort(m, goal - m.used) });
}

/** The bar's parts as percentages of the track, and what a meter says about it. */
export function usageBar(t: ProgressTranslate, m: UsageTargetMeter, goal: number) {
  const over = m.used > goal;
  return {
    over,
    fill: ((over ? goal : m.used) / m.total) * 100,
    overLeft: (goal / m.total) * 100,
    overWidth: over ? ((m.used - goal) / m.total) * 100 : 0,
    targetAt: (goal / m.total) * 100,
    valueText: t('data.progress.usage.valueText', { used: `${usageFigure(m, m.used)}${m.unit}`, total: usageFigure(m, m.total), goal: usageFigure(m, goal), status: usageStatus(t, m, goal) }),
    tagText: t('data.progress.usage.target', { value: usageShort(m, goal) }),
  };
}

/** Left of the target tag: centred on the target, kept inside the bar. */
export const usageTagLeft = (fraction: number, barWidth: number, tagWidth: number) => clamp(fraction * barWidth - tagWidth / 2, 0, Math.max(0, barWidth - tagWidth));

/** Change since last period, in whole percent. */
export const usageChange = (m: UsageTargetMeter) => Math.round(((m.used - m.prev) / m.prev) * 100);

/** The target one step lower or higher, kept between one step and the total. */
const usageStepGoal = (m: UsageTargetMeter, goal: number, direction: 1 | -1) => clamp(goal + direction * m.step, m.step, m.total);

/** Where you will land by the end of the period at this pace. */
export function usageProjection(t: ProgressTranslate, m: UsageTargetMeter, goal: number, day: number, days: number, month: string) {
  const projected = Math.round((m.used * days) / day / m.step) * m.step;
  const landing = Math.min(projected, m.total);
  let tail: { warn: boolean; text: string };
  if (projected > m.total) tail = { warn: true, text: t('data.progress.usage.pastCap', { cap: usageShort(m, m.total), day: Math.floor((day * m.total) / m.used), month }) };
  else if (projected > goal) tail = { warn: true, text: t('data.progress.usage.overTarget', { amount: usageShort(m, projected - goal) }) };
  else tail = { warn: false, text: t('data.progress.usage.underTarget', { amount: usageShort(m, goal - projected) }) };
  return { projected, landing, tail, ghostLeft: (m.used / m.total) * 100, ghostWidth: ((landing - m.used) / m.total) * 100, reachesCap: landing >= m.total };
}

/** The set-the-target look: the target for a pointer position along the bar, and the summary of every meter. */
export const usageGoalAt = (m: UsageTargetMeter, clientX: number, rect: { left: number; width: number }) => clamp(Math.round((((clientX - rect.left) / rect.width) * m.total) / m.step) * m.step, m.step, m.total);

export const usageUnderCount = (meters: readonly UsageTargetMeter[], goals: readonly number[]) => meters.filter((m, i) => m.used <= (goals[i] as number)).length;

/** The keys that move a target knob (APG slider): arrows by a step, Page keys by five, Home and End to the ends. */
export function usageKnobKey(key: string, goal: number, m: UsageTargetMeter): number | null {
  if (key === 'ArrowRight' || key === 'ArrowUp') return clamp(goal + m.step, m.step, m.total);
  if (key === 'ArrowLeft' || key === 'ArrowDown') return clamp(goal - m.step, m.step, m.total);
  if (key === 'PageUp') return clamp(goal + m.step * 5, m.step, m.total);
  if (key === 'PageDown') return clamp(goal - m.step * 5, m.step, m.total);
  if (key === 'Home') return m.step;
  if (key === 'End') return m.total;
  return null;
}

/* ── the machine of the set-the-target look ── */

export interface UsageState {
  /** The target of every meter now. */
  goals: number[];
  /** The targets as last saved. */
  saved: number[];
  /** Save was just pressed: the button says Saved for a moment. */
  justSaved: boolean;
}

export interface UsageEvents {
  onTargetChange?: ((key: string, goal: number) => void) | undefined;
  onSave?: ((goals: Record<string, number>) => void) | undefined;
}

export interface UsageMachine {
  store: ProgressStore<UsageState>;
  /** The latest callbacks; call on every render. */
  listen: (events: UsageEvents) => void;
  /** Moves a target to a value, rounded to the meter's step and kept inside the meter. */
  set: (index: number, value: number) => void;
  /** Moves a target one step, as the edit buttons do. */
  step: (index: number, direction: 1 | -1) => void;
  save: () => void;
  destroy: () => void;
}

/** The targets of the meters, what was last saved, and the Saved moment after Save. */
export function createUsageMachine(meters: readonly UsageTargetMeter[]): UsageMachine {
  const goals = meters.map((m) => m.goal);
  const store = createProgressStore<UsageState>({ goals, saved: goals.slice(), justSaved: false });
  let events: UsageEvents = {};
  let timer: ReturnType<typeof setTimeout> | undefined;
  const move = (index: number, goal: number) => {
    const s = store.get();
    if (goal === s.goals[index]) return;
    store.set({ goals: s.goals.map((g, i) => (i === index ? goal : g)), justSaved: false });
    events.onTargetChange?.((meters[index] as UsageTargetMeter).key, goal);
  };
  return {
    store,
    listen: (next) => {
      events = next;
    },
    set: (index, value) => {
      const m = meters[index] as UsageTargetMeter;
      move(index, clamp(Math.round(value / m.step) * m.step, m.step, m.total));
    },
    step: (index, direction) => {
      const m = meters[index] as UsageTargetMeter;
      move(index, usageStepGoal(m, store.get().goals[index] as number, direction));
    },
    save: () => {
      const s = store.get();
      store.set({ saved: s.goals.slice(), justSaved: true });
      events.onSave?.(Object.fromEntries(meters.map((m, i) => [m.key, s.goals[i] as number])));
      clearTimeout(timer);
      timer = setTimeout(() => store.set({ justSaved: false }), 1600);
    },
    destroy: () => clearTimeout(timer),
  };
}

/** Whether any target differs from the last save. */
export const usageDirty = (s: UsageState) => s.goals.some((g, i) => g !== s.saved[i]);
