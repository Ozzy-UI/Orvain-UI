import { clamp } from '../helpers';
import { PROGRESS_LOCALE, type ProgressTranslate } from './core';

/* Spending: the meter (Refined), the pace on the bar, the allowance per day. State and maths only. */

/** The default month: spend per day of November 2026. */
const SPENDING_DAILY = [38, 52, 12, 45, 61, 0, 0, 48, 72, 55, 40, 64, 58, 0, 0, 88, 51, 47, 62, 71, 0, 0, 93, 66, 58, 49, 74, 0, 0, 81];

export interface SpendingData {
  /** Spend on each day of the month (day 1 first). Default: the demo November. */
  daily?: number[];
  /** Monthly limit. Default 1200. */
  limit?: number;
  /** Today's day of the month. Default 14. */
  day?: number;
  /** Year and zero-based month the days belong to. Default November 2026. */
  year?: number;
  month?: number;
  /** Currency symbol put before amounts. Default "$". */
  currency?: string;
}

/** The month the numbers belong to: day names, money, spent so far. */
export function spendingMonth(o: SpendingData = {}) {
  const daily = o.daily ?? SPENDING_DAILY;
  const year = o.year ?? 2026;
  const month = o.month ?? 10;
  const currency = o.currency ?? '$';
  const locale = PROGRESS_LOCALE;
  return {
    daily,
    days: daily.length,
    currency,
    day: clamp(o.day ?? 14, 1, daily.length),
    limit: o.limit ?? 1200,
    money: (n: number) => currency + Math.round(n).toLocaleString(locale),
    spentBy: (d: number) => daily.slice(0, d).reduce((a, b) => a + b, 0),
    monthName: new Date(year, month, 1).toLocaleDateString(locale, { month: 'long' }),
    monthShort: (d = 1) => new Date(year, month, d).toLocaleDateString(locale, { month: 'short' }),
    dayName: (d: number) => new Date(year, month, d).toLocaleDateString(locale, { weekday: 'short', month: 'short', day: 'numeric' }),
    resets: new Date(year, month + 1, 1).toLocaleDateString(locale, { month: 'short', day: 'numeric' }),
  };
}
export type SpendingMonth = ReturnType<typeof spendingMonth>;

/** The words of the Demo capsule's days. */
export function spendingDemoLabels(m: SpendingMonth, o: SpendingData, days: readonly number[], t: ProgressTranslate) {
  return days.map((d) => t('data.progress.spending.demoDay', { month: new Date(o.year ?? 2026, o.month ?? 10, d).toLocaleDateString(PROGRESS_LOCALE, { month: 'short' }), day: d }));
}

/** Reads the amount typed in Manage: a positive number, or null. */
export function parseSpendingLimit(text: string): number | null {
  const n = Number(text.replace(/[^\d.]/g, ''));
  return n > 0 ? n : null;
}

export type SpendingStatus = { kind: 'err' | 'warn' | 'txt'; text: string } | { kind: 'none'; text: '' };

/* ── Refined: one meter ── */

export function spendingMeter(m: SpendingMonth, day: number, limit: number, t: ProgressTranslate) {
  const spent = m.spentBy(day);
  const percent = Math.round((spent / limit) * 100);
  const over = spent > limit;
  const near = percent >= 80 && !over;
  const status: SpendingStatus = over
    ? { kind: 'err', text: t('data.progress.spending.overLimit') }
    : near
      ? { kind: 'warn', text: t('data.progress.spending.nearLimit') }
      : { kind: 'txt', text: t('data.progress.spending.onTrack') };
  return {
    spent,
    percent,
    over,
    near,
    status,
    /** The brand fill's width and the overspend's, as percentages of the track. */
    fill: over ? (limit / spent) * 100 : (spent / limit) * 100,
    overWidth: over ? ((spent - limit) / spent) * 100 : 0,
    limitAt: over ? (limit / spent) * 100 : 100,
    valueText: t('data.progress.spending.valueText', { spent: m.money(spent), limit: m.money(limit), percent }) + (over ? t('data.progress.spending.overByText', { amount: m.money(spent - limit) }) : percent >= 80 ? t('data.progress.spending.nearLimitText') : ''),
  };
}

/* ── Pace: spent, even pace, forecast ── */

export function spendingPace(m: SpendingMonth, day: number, limit: number, t: ProgressTranslate) {
  const spent = m.spentBy(day);
  const percent = (spent / limit) * 100;
  const pace = (limit * day) / m.days;
  const forecast = (spent / day) * m.days;
  const scale = Math.max(limit, forecast, spent);
  const warn = forecast > limit && spent <= limit;
  const err = spent > limit;
  const d = spent - pace;
  let status: SpendingStatus;
  let text: string;
  if (err) {
    status = { kind: 'err', text: t('data.progress.spending.overBy', { amount: m.money(spent - limit) }) };
    text = t('data.progress.spending.textOver', { amount: m.money(spent - limit) });
  } else if (warn) {
    status = { kind: 'warn', text: t('data.progress.spending.onTrackOver', { amount: m.money(forecast - limit) }) };
    text = t('data.progress.spending.textForecastOver', { forecast: m.money(forecast), amount: m.money(forecast - limit) });
  } else {
    const key = d <= 0 ? 'under' : 'over';
    status = { kind: 'txt', text: t(`data.progress.spending.${key}Pace`, { amount: m.money(Math.abs(d)) }) };
    text = t(`data.progress.spending.text${key === 'under' ? 'Under' : 'Over'}Pace`, { amount: m.money(Math.abs(d)), forecast: m.money(forecast) });
  }
  return {
    spent,
    pace,
    forecast,
    warn,
    err,
    status,
    forecastWidth: (Math.min(forecast, scale) / scale) * 100,
    fillWidth: (spent / scale) * 100,
    paceAt: (pace / scale) * 100,
    limitAt: (limit / scale) * 100,
    valueText: `${t('data.progress.spending.valueText', { spent: m.money(spent), limit: m.money(limit), percent: Math.round(percent) })}; ${text}`,
  };
}

/** Left of a marker on the pace bar: centred on its fraction, kept inside the box. */
export function spendingMarkerLeft(fraction: number, boxWidth: number, markerWidth: number) {
  return clamp(fraction * boxWidth - markerWidth / 2, 0, Math.max(0, boxWidth - markerWidth));
}

/* ── Allowance: what is left, per day ── */

const BAR_AREA = 86;

export function spendingAllowance(m: SpendingMonth, day: number, limit: number, t: ProgressTranslate) {
  const spent = m.spentBy(day);
  const left = limit - spent;
  const remaining = m.days - day;
  const perDay = left > 0 && remaining ? left / remaining : 0;
  const dailyBudget = limit / m.days;
  const max = 100 * (limit / 1200);
  const height = (v: number) => clamp((v / max) * BAR_AREA, 3, BAR_AREA);
  const low = left > 0 && perDay < dailyBudget * 0.75;
  const status: SpendingStatus = left <= 0 ? { kind: 'err', text: t('data.progress.spending.overBy', { amount: m.money(-left) }) } : low ? { kind: 'warn', text: t('data.progress.spending.runningLow') } : { kind: 'none', text: '' };
  /** What one day says: its name, its figure and a second line. */
  const info = (d: number) => {
    if (d <= day) {
      const v = m.daily[d - 1] as number;
      const diff = v - dailyBudget;
      return {
        title: m.dayName(d) + (d === day ? ` · ${t('data.progress.spending.today')}` : ''),
        value: v ? t('data.progress.spending.spentAmount', { amount: m.money(v) }) : t('data.progress.spending.nothingSpent'),
        note: v ? t(diff > 0 ? 'data.progress.spending.diffOver' : 'data.progress.spending.diffUnder', { amount: m.money(Math.abs(diff)), daily: m.money(dailyBudget) }) : '',
      };
    }
    return { title: m.dayName(d), value: perDay > 0 ? t('data.progress.spending.available', { amount: m.money(perDay) }) : t('data.progress.spending.nothingLeft'), note: t('data.progress.spending.planned') };
  };
  return {
    spent,
    left,
    remaining,
    perDay,
    dailyBudget,
    low,
    over: left <= 0,
    status,
    height,
    budgetBottom: height(dailyBudget),
    info,
    bars: m.daily.map((v, i) => {
      const d = i + 1;
      const future = d > day;
      return { day: d, future, allow: future && perDay > 0, today: d === day, height: height(future ? perDay : v) };
    }),
    leftText: left > 0 ? { amount: m.money(left), word: t(remaining === 1 ? 'data.progress.spending.leftForOne' : 'data.progress.spending.leftFor', { count: remaining }) } : null,
    spentOfLimit: t('data.progress.spending.spentOfLimit', { spent: m.money(spent), limit: m.money(limit) }),
    valueMax: Math.round(dailyBudget),
    valueNow: Math.round(Math.min(perDay, dailyBudget)),
    valueText: t('data.progress.spending.allowText', { perDay: m.money(perDay), count: remaining, left: m.money(Math.max(0, left)) }) + (low ? t('data.progress.spending.lowText') : '') + (left <= 0 ? t('data.progress.spending.overByText', { amount: m.money(-left) }) : ''),
  };
}

/** The day an arrow key moves the focused bar to, or null. */
export function spendingDayKey(key: string, current: number, days: number): number | null {
  if (key === 'ArrowRight') return Math.min(days, current + 1);
  if (key === 'ArrowLeft') return Math.max(1, current - 1);
  if (key === 'Home') return 1;
  if (key === 'End') return days;
  return null;
}
