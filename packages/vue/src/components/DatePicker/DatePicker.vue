<script setup lang="ts">
import {
  computed,
  nextTick,
  ref,
  useId,
  watch,
  type ComponentPublicInstance,
} from 'vue';
import { clsx } from 'clsx';
import {
  addDays,
  addMonthsClamped,
  clampDay,
  dayKey,
  formatMonthLabel,
  formatShortDate,
  isBeforeDay,
  isDayOutOfRange,
  isSameDay,
  isSameMonth,
  monthGridCells,
  shiftMonth,
  startOfMonth,
  weekdayLabels as buildWeekdayLabels,
  type MonthGridCell,
} from '@orvain/utils';
import { MonthSwitcher, type MonthSwitcherProps } from '../MonthSwitcher';
import { DayCell } from '../DayCell';
import type { DayCellProps, DayCellState, DayCellType } from '../DayCell';
import { FlatButton } from '../FlatButton';
import { QuickRangeOption } from '../QuickRangeOption';
import { SkeuomorphicButton } from '../SkeuomorphicButton';
import { useControllableState } from '../../internal/useControllableState';
import { useNow } from '../../internal/useNow';
import styles from '@orvain/styles/components/DatePicker/DatePicker.module.css';
import { useAriaLabel } from '../../internal/useAriaLabel';

export type DatePickerWeekdayStart = 0 | 1 | 2 | 3 | 4 | 5 | 6;

/** Figma "Type" axis — Single Date Picker vs. Range Picker. */
export type DatePickerMode = 'single' | 'range';

/** A date range; either end is `null` while the range is being picked. */
export interface DatePickerRange {
  start: Date | null;
  end: Date | null;
}

/** Why the range changed: a day click or a preset from the rail. */
export interface DatePickerRangeChangeDetails {
  source: 'day' | 'preset';
  /** The applied preset, when `source` is `'preset'`. */
  presetId?: string;
}

export interface DatePickerProps {
  /** Figma "Type" axis. `'single'` selects one date; `'range'` selects a start + end date. Default `'single'`. */
  mode?: DatePickerMode;
  /** Controlled month being displayed. If omitted, the picker manages its own. */
  month?: Date;
  /** Initial month for uncontrolled use. Ignored when `month` is provided. */
  defaultMonth?: Date;
  /** Controlled selected date (`v-model`) — Figma "active" Day Cell. Ignored when `mode='range'`. */
  modelValue?: Date | null;
  /** Initial selection for uncontrolled use. Ignored when `modelValue` is provided. */
  defaultValue?: Date | null;
  /** Range mode — controlled range (`v-model:range`). */
  range?: DatePickerRange;
  /** Range mode — initial range for uncontrolled use. Ignored when `range` is provided. */
  defaultRange?: DatePickerRange;
  /** Earliest selectable date (inclusive). Cells before this render disabled. */
  minDate?: Date;
  /** Latest selectable date (inclusive). Cells after this render disabled. */
  maxDate?: Date;
  /** Dates that should display a top-marker dot (Figma "marked" Day Cell type). */
  markedDates?: readonly Date[];
  /** Where the marked-day dot sits: `top` (Figma) or `bottom` (website, under the number). Default `top`. */
  markPlacement?: 'top' | 'bottom';
  /**
   * The date rendered as Figma Day Cell "Type=Today" (1px brand border +
   * brand text, `aria-current="date"`). Defaults to the browser's current
   * date (read after hydration); pass `null` to hide the today marker.
   */
  today?: Date | null;
  /**
   * Always render 6 week rows (trailing rows stay invisible) so the panel
   * height never jumps between months — recommended inside popovers.
   * Default `false` (4–6 rows, as the Figma Feb 2026 frame shows 5).
   */
  fixedWeeks?: boolean;
  /** Figma Day Cells "Border" axis — 1px Neutrals/Border/Subtle stroke on every day cell. */
  cellBorder?: boolean;
  /** First day of the week: 0 = Sunday, 1 = Monday (Figma default), …, 6 = Saturday. */
  weekStartsOn?: DatePickerWeekdayStart;
  /** Override the month label (default formatted via `Intl.DateTimeFormat`, e.g. "February 2026"). */
  monthLabel?: string;
  /**
   * Override the weekday labels (length 7, ordered from `weekStartsOn`).
   * Default: locale 3-letter uppercase ("MON", "TUE", …).
   */
  weekdayLabels?: readonly string[];
  /** BCP 47 locale used to derive the default month, weekday and day labels. */
  locale?: string;
  /** Figma "Footer" — show the action footer row (default `true`). */
  footer?: boolean;
  /** Figma "Show Tertiary Action" — show the leading Reset button (default `true`). */
  showTertiaryAction?: boolean;
  /**
   * Figma "Pill" axis — full-radius rounding on inner sub-parts
   * (MonthSwitcher nav, weekday chips, day cells, footer buttons).
   * The panel itself keeps its 24px radius.
   */
  pill?: boolean;
  /** Figma "Shadow" axis — skeuomorphic nav buttons + Save button. */
  shadow?: boolean;
  /** Reset button label. */
  resetLabel?: string;
  /** Cancel button label. */
  cancelLabel?: string;
  /** Save button label. */
  saveLabel?: string;
  /** Accessible label for the previous-month nav button. */
  previousMonthLabel?: string;
  /** Accessible label for the next-month nav button. */
  nextMonthLabel?: string;
  /**
   * Number of months rendered side by side. Default: `2` when `mode='range'`
   * (Figma Range Picker), `1` otherwise. The second month is always the
   * month after the first.
   */
  months?: 1 | 2;
  /**
   * Range mode — preset rail (Figma Range Picker "Time Filter"). Defaults to
   * Today … All time when `mode='range'`; pass `[]` to hide the rail.
   */
  presets?: readonly DatePickerPreset[];
  /** Overrides forwarded to the inner `<DayCell>`.
   *  @example <DatePicker :day-cell-props="{ state: 'default', pill: true }" /> */
  dayCellProps?: Partial<DayCellProps>;
  /** Overrides forwarded to the inner `<MonthSwitcher>`.
   *  @example <DatePicker :date-selector-props="{ pill: true, shadow: true }" /> */
  dateSelectorProps?: Partial<MonthSwitcherProps>;
  /** Range mode — leading label of the footer range summary. Default `"Range:"`. */
  rangeLabel?: string;
}

export interface DatePickerPreset {
  /** Stable identifier. */
  id: string;
  /** Label rendered in the preset button. */
  label: string;
  /** Resolves the `[start, end]` range for the given "today". */
  getRange: (today: Date) => [Date, Date];
}

const props = withDefaults(defineProps<DatePickerProps>(), {
  markPlacement: 'top',
  mode: 'single',
  rangeLabel: 'Range:',
  modelValue: undefined,
  defaultValue: null,
  range: undefined,
  weekStartsOn: 1,
  fixedWeeks: false,
  cellBorder: false,
  locale: 'en-US',
  footer: true,
  showTertiaryAction: true,
  pill: false,
  shadow: false,
  resetLabel: 'Reset',
  cancelLabel: 'Cancel',
  saveLabel: 'Save',
  previousMonthLabel: 'Previous month',
  nextMonthLabel: 'Next month',
});
const { ariaLabel } = useAriaLabel(() => 'Date picker');

const emit = defineEmits<{
  previousMonth: [newMonth: Date];
  nextMonth: [newMonth: Date];
  /** Every day click, with the picked date; Save is reported separately (`save`). */
  'update:modelValue': [value: Date];
  valueChange: [value: Date, details: { source: 'day' }];
  /** Range mode — a day click or a preset changed the range. */
  'update:range': [range: DatePickerRange];
  rangeChange: [range: DatePickerRange, details: DatePickerRangeChangeDetails];
  reset: [];
  cancel: [];
  save: [];
}>();

defineSlots<{
  /** Overrides `rangeLabel`. */
  rangeLabel?(): unknown;
  /** Overrides `resetLabel`. */
  resetLabel?(): unknown;
  /** Overrides `cancelLabel`. */
  cancelLabel?(): unknown;
  /** Overrides `saveLabel`. */
  saveLabel?(): unknown;
}>();

type DayCellEntry = MonthGridCell;

const DEFAULT_PRESETS: readonly DatePickerPreset[] = [
  { id: 'today', label: 'Today', getRange: (t) => [t, t] },
  { id: 'last-7-days', label: 'Last 7 days', getRange: (t) => [addDays(t, -6), t] },
  { id: 'last-30-days', label: 'Last 30 days', getRange: (t) => [addDays(t, -29), t] },
  { id: 'last-3-months', label: 'Last 3 months', getRange: (t) => [addMonthsClamped(t, -3), t] },
  { id: 'last-12-months', label: 'Last 12 months', getRange: (t) => [addMonthsClamped(t, -12), t] },
  { id: 'month-to-date', label: 'Month to date', getRange: (t) => [startOfMonth(t), t] },
  { id: 'year-to-date', label: 'Year to date', getRange: (t) => [new Date(t.getFullYear(), 0, 1), t] },
  { id: 'all-time', label: 'All time', getRange: (t) => [new Date(2000, 0, 1), t] },
];

const monthId = `orvain-datepicker-${useId()}-month`;

const { now } = useNow(() => props.today ?? undefined);
// Unset until the user pages, so an uncontrolled picker opens on the current month once the clock is read.
const [storedMonth, setMonth] = useControllableState<Date | null>({
  value: () => props.month,
  defaultValue: props.defaultMonth ?? null,
  name: 'DatePicker month',
});
const [selectedValue, setSelected, isSelectedControlled] = useControllableState<Date | null>({
  value: () => props.modelValue,
  defaultValue: props.defaultValue,
  name: 'DatePicker modelValue',
});
const [rangeValue, setRange] = useControllableState<DatePickerRange>({
  value: () => props.range,
  defaultValue: props.defaultRange ?? { start: null, end: null },
  name: 'DatePicker range',
});
const rangeStartValue = computed(() => rangeValue.value.start);
const rangeEndValue = computed(() => rangeValue.value.end);
// Roving-tabindex target (APG date-picker grid). `null` = derive it.
const focusedDate = ref<Date | null>(null);
const hoverDate = ref<Date | null>(null);
const cellEls = new Map<string, HTMLButtonElement>();

// Keep the uncontrolled defaults in sync if the parent swaps them in.
watch(
  () => props.defaultMonth,
  (v) => {
    if (v !== undefined) setMonth(v);
  },
);
watch(
  () => props.defaultValue,
  (v) => {
    if (!isSelectedControlled.value) setSelected(v ?? null);
  },
);

const monthValue = computed<Date>(() => storedMonth.value ?? now.value);
const todayValue = computed<Date | null>(() => (props.today === null ? null : now.value));
// A band is only drawn once both ends exist and differ.
const hasFullRange = computed(
  () =>
    props.mode === 'range' &&
    rangeStartValue.value != null &&
    rangeEndValue.value != null &&
    !isSameDay(rangeStartValue.value, rangeEndValue.value),
);

const monthCount = computed<number>(
  () => props.months ?? (props.mode === 'range' ? 2 : 1),
);
const resolvedPresets = computed<readonly DatePickerPreset[]>(() =>
  props.mode === 'range' ? props.presets ?? DEFAULT_PRESETS : [],
);
// Figma Range Picker layout: preset rail + side-by-side months + "Range:" footer.
const rangeLayout = computed(
  () =>
    props.mode === 'range' &&
    (monthCount.value === 2 || resolvedPresets.value.length > 0),
);
const activePresetId = ref<string | null>(null);

// Displayed months: the first one, then the following month(s).
const visibleMonths = computed<Date[]>(() =>
  Array.from({ length: monthCount.value }, (_, i) =>
    shiftMonth(monthValue.value, i),
  ),
);

function monthLabelFor(m: Date, index: number): string {
  return index === 0 && props.monthLabel
    ? props.monthLabel
    : formatMonthLabel(m, props.locale);
}

function monthLabelId(index: number): string {
  return index === 0 ? monthId : `${monthId}-${index}`;
}

const rangeSummary = computed(() => {
  const s = rangeStartValue.value;
  const e = rangeEndValue.value;
  if (s && e) return `${formatShortDate(s, props.locale)} - ${formatShortDate(e, props.locale)}`;
  if (s) return formatShortDate(s, props.locale);
  return '—';
});

const resolvedWeekdayLabels = computed<string[]>(() =>
  props.weekdayLabels && props.weekdayLabels.length === 7
    ? [...props.weekdayLabels]
    : buildWeekdayLabels(props.weekStartsOn, props.locale).map((l) => l.toLocaleUpperCase(props.locale)),
);

const weekdayFullNames = computed<string[]>(() =>
  buildWeekdayLabels(props.weekStartsOn, props.locale, 'long'),
);

const dayLabelFormatter = computed(
  () => new Intl.DateTimeFormat(props.locale, { dateStyle: 'full' }),
);

const grids = computed(() =>
  visibleMonths.value.map((m) =>
    monthGridCells(m, props.weekStartsOn, props.fixedWeeks),
  ),
);

const markedKeys = computed<Set<string>>(() => {
  const s = new Set<string>();
  if (!props.markedDates) return s;
  for (const d of props.markedDates) s.add(dayKey(d));
  return s;
});

function isSelectable(d: Date): boolean {
  return (
    visibleMonths.value.some((m) => isSameMonth(m, d)) &&
    !isDayOutOfRange(d, props.minDate, props.maxDate)
  );
}

// The one day cell that sits in the Tab order: the last keyboard-focused
// day, else the selection, else today, else the first selectable day.
const tabbableDate = computed<Date | null>(() => {
  const anchor =
    props.mode === 'range' ? rangeStartValue.value : selectedValue.value;
  for (const candidate of [focusedDate.value, anchor, todayValue.value]) {
    if (candidate && isSelectable(candidate)) return candidate;
  }
  return (
    grids.value
      .flat(2)
      .find((c) => c.inMonth && isSelectable(c.date))?.date ?? null
  );
});

function isTodayCell(cell: DayCellEntry): boolean {
  return (
    cell.inMonth &&
    todayValue.value != null &&
    isSameDay(cell.date, todayValue.value)
  );
}

function cellType(cell: DayCellEntry): DayCellType {
  if (isTodayCell(cell)) return 'today';
  if (isInRangeCell(cell)) return 'range';
  return cell.inMonth && markedKeys.value.has(dayKey(cell.date))
    ? 'marked'
    : 'basic';
}

function isOutOfBoundsCell(cell: DayCellEntry): boolean {
  return cell.inMonth && isDayOutOfRange(cell.date, props.minDate, props.maxDate);
}

function isRangeStartCell(cell: DayCellEntry): boolean {
  return (
    props.mode === 'range' &&
    cell.inMonth &&
    rangeStartValue.value != null &&
    isSameDay(cell.date, rangeStartValue.value)
  );
}

function isRangeEndCell(cell: DayCellEntry): boolean {
  return (
    props.mode === 'range' &&
    cell.inMonth &&
    rangeEndValue.value != null &&
    isSameDay(cell.date, rangeEndValue.value)
  );
}

function isInRangeCell(cell: DayCellEntry): boolean {
  if (!hasFullRange.value || !cell.inMonth) return false;
  if (isRangeStartCell(cell) || isRangeEndCell(cell)) return false;
  return (
    !isBeforeDay(cell.date, rangeStartValue.value as Date) &&
    isBeforeDay(cell.date, rangeEndValue.value as Date)
  );
}

// Leading outside-month days that fall inside the range keep the band
// (Figma 4916:11164) but stay muted (#CBCBCB, disabled).
function isOutsideInBand(cell: DayCellEntry): boolean {
  return (
    hasFullRange.value &&
    !cell.inMonth &&
    !cell.trailing &&
    !isBeforeDay(cell.date, rangeStartValue.value as Date) &&
    !isBeforeDay(rangeEndValue.value as Date, cell.date)
  );
}

// Range preview: while the end is pending, the hovered / focused day acts as a
// provisional end and the days in between get the band (Proposed).
const previewBounds = computed<{ lo: Date; hi: Date } | null>(() => {
  const s = rangeStartValue.value;
  if (props.mode !== 'range' || s == null || rangeEndValue.value != null) return null;
  const p = hoverDate.value ?? focusedDate.value;
  if (p == null || isSameDay(p, s)) return null;
  return isBeforeDay(p, s) ? { lo: p, hi: s } : { lo: s, hi: p };
});

function isPreviewCell(cell: DayCellEntry): boolean {
  const b = previewBounds.value;
  return (
    b != null &&
    cell.inMonth &&
    !isOutOfBoundsCell(cell) &&
    !isBeforeDay(cell.date, b.lo) &&
    !isBeforeDay(b.hi, cell.date)
  );
}

function isPreviewEdge(cell: DayCellEntry, edge: 'lo' | 'hi'): boolean {
  const b = previewBounds.value;
  return b != null && isPreviewCell(cell) && isSameDay(cell.date, b[edge]);
}

function handleCellHover(cell: DayCellEntry): void {
  if (props.mode === 'range' && cell.inMonth && !isOutOfBoundsCell(cell)) {
    hoverDate.value = cell.date;
  }
}

function isInBand(cell: DayCellEntry): boolean {
  return (
    (hasFullRange.value &&
      (isInRangeCell(cell) || isRangeStartCell(cell) || isRangeEndCell(cell))) ||
    isOutsideInBand(cell)
  );
}

function isBandStart(cell: DayCellEntry): boolean {
  return (
    isRangeStartCell(cell) ||
    (isOutsideInBand(cell) && isSameDay(cell.date, rangeStartValue.value as Date))
  );
}

function isBandEnd(cell: DayCellEntry): boolean {
  return (
    isRangeEndCell(cell) ||
    (isOutsideInBand(cell) && isSameDay(cell.date, rangeEndValue.value as Date))
  );
}

function isSelectedCell(cell: DayCellEntry): boolean {
  if (!cell.inMonth) return false;
  if (props.mode === 'range') {
    return isRangeStartCell(cell) || isRangeEndCell(cell) || isInRangeCell(cell);
  }
  return selectedValue.value != null && isSameDay(cell.date, selectedValue.value);
}

function isTabbableCell(cell: DayCellEntry): boolean {
  return (
    tabbableDate.value != null &&
    cell.inMonth &&
    isSameDay(cell.date, tabbableDate.value)
  );
}

function cellState(cell: DayCellEntry): DayCellState {
  if (isOutOfBoundsCell(cell)) return 'disabled';
  if (props.mode === 'range') {
    if (isRangeStartCell(cell) || isRangeEndCell(cell)) return 'active';
    return cell.inMonth ? 'default' : 'disabled';
  }
  if (
    cell.inMonth &&
    selectedValue.value != null &&
    isSameDay(cell.date, selectedValue.value)
  ) {
    return 'active';
  }
  return cell.inMonth ? 'default' : 'disabled';
}

function registerCell(cell: DayCellEntry, el: Element | ComponentPublicInstance | null) {
  const key = dayKey(cell.date);
  const node = el && '$el' in el ? (el.$el as HTMLButtonElement) : (el as HTMLButtonElement | null);
  // Only in-month cells are registered: the same date can appear as an
  // outside day in the neighbouring grid.
  if (!cell.inMonth) return;
  if (node) cellEls.set(key, node);
  else cellEls.delete(key);
}

function handleCellFocus(cell: DayCellEntry) {
  if (cell.inMonth) focusedDate.value = cell.date;
}

function handleSelect(cell: DayCellEntry) {
  if (!cell.inMonth || isOutOfBoundsCell(cell)) return;
  if (props.mode === 'range') {
    handleRangeSelect(cell.date);
    return;
  }
  setSelected(cell.date);
  emit('update:modelValue', cell.date);
  emit('valueChange', cell.date, { source: 'day' });
}

function handleRangeSelect(date: Date) {
  activePresetId.value = null;
  let nextStart: Date;
  let nextEnd: Date | null;

  const start = rangeStartValue.value;
  const end = rangeEndValue.value;

  if (start == null || end != null) {
    nextStart = date;
    nextEnd = null;
  } else if (isBeforeDay(date, start)) {
    nextStart = date;
    nextEnd = start;
  } else {
    nextStart = start;
    nextEnd = date;
  }

  commitRange({ start: nextStart, end: nextEnd }, { source: 'day' });
}

function commitRange(next: DatePickerRange, details: DatePickerRangeChangeDetails) {
  setRange(next);
  emit('update:range', next);
  emit('rangeChange', next, details);
}

function goToMonth(target: Date) {
  const current = monthValue.value;
  if (isSameMonth(current, target)) return;
  const next = startOfMonth(target);
  setMonth(next);
  if (isBeforeDay(next, current)) emit('previousMonth', next);
  else emit('nextMonth', next);
}

/** Scrolls the displayed month(s) just enough to make `target` visible. */
function revealDate(target: Date) {
  const current = monthValue.value;
  for (let i = 0; i < monthCount.value; i += 1) {
    if (isSameMonth(shiftMonth(current, i), target)) return;
  }
  goToMonth(
    isBeforeDay(target, current)
      ? startOfMonth(target)
      : shiftMonth(target, -(monthCount.value - 1)),
  );
}

// Preset click: select the range, show the month(s) that contain it.
function handlePreset(preset: DatePickerPreset) {
  const base = todayValue.value ?? now.value;
  const [rawStart, rawEnd] = preset.getRange(
    new Date(base.getFullYear(), base.getMonth(), base.getDate()),
  );
  const nextStart = clampDay(rawStart, props.minDate, props.maxDate);
  const nextEnd = clampDay(rawEnd, props.minDate, props.maxDate);
  activePresetId.value = preset.id;
  // Start month on the left unless the range is longer than the visible
  // window, then end it on the last visible month.
  const span =
    (nextEnd.getFullYear() - nextStart.getFullYear()) * 12 +
    (nextEnd.getMonth() - nextStart.getMonth());
  goToMonth(
    span < monthCount.value
      ? startOfMonth(nextStart)
      : shiftMonth(nextEnd, -(monthCount.value - 1)),
  );
  commitRange({ start: nextStart, end: nextEnd }, { source: 'preset', presetId: preset.id });
}

// Last committed (Saved) value for uncontrolled Cancel; starts at the defaults.
let committed: { date: Date | null; range: DatePickerRange } = {
  date: props.defaultValue,
  range: props.defaultRange ?? { start: null, end: null },
};

function handleReset() {
  activePresetId.value = null;
  setSelected(null);
  setRange({ start: null, end: null });
  emit('reset');
}

function handleCancel() {
  activePresetId.value = null;
  setSelected(committed.date);
  setRange(committed.range);
  emit('cancel');
}

function handleSave() {
  committed = { date: selectedValue.value ?? null, range: rangeValue.value };
  emit('save');
}

function handlePrevious() {
  const next = shiftMonth(monthValue.value, -1);
  setMonth(next);
  emit('previousMonth', next);
}

function handleNext() {
  const next = shiftMonth(monthValue.value, 1);
  setMonth(next);
  emit('nextMonth', next);
}

// WAI-ARIA APG date-picker grid keys. Enter / Space stay native (button).
async function handleGridKeydown(event: KeyboardEvent) {
  const current = tabbableDate.value;
  if (!current) return;
  const weekOffset = (current.getDay() - props.weekStartsOn + 7) % 7;
  let next: Date;
  // Two-up: crossing the seam moves along the same visual row, i.e. from the
  // left grid's last column to the right grid's first column (and back).
  const seam = (fromGrid: number, fromCol: number, toGrid: number, toCol: number): Date | null => {
    const src = grids.value[fromGrid];
    const dst = grids.value[toGrid];
    const fromMonth = visibleMonths.value[fromGrid];
    if (!src || !dst || !fromMonth || !isSameMonth(current, fromMonth)) return null;
    if (weekOffset !== fromCol) return null;
    const rowIdx = src.findIndex(
      (row) => row[fromCol]?.inMonth && isSameDay(row[fromCol]!.date, current),
    );
    const target = dst[rowIdx]?.[toCol];
    return target?.inMonth ? target.date : null;
  };
  switch (event.key) {
    case 'ArrowRight': next = (monthCount.value === 2 ? seam(0, 6, 1, 0) : null) ?? addDays(current, 1); break;
    case 'ArrowLeft':  next = (monthCount.value === 2 ? seam(1, 0, 0, 6) : null) ?? addDays(current, -1); break;
    case 'ArrowDown':  next = addDays(current, 7); break;
    case 'ArrowUp':    next = addDays(current, -7); break;
    case 'Home':       next = addDays(current, -weekOffset); break;
    case 'End':        next = addDays(current, 6 - weekOffset); break;
    case 'PageUp':     next = addMonthsClamped(current, event.shiftKey ? -12 : -1); break;
    case 'PageDown':   next = addMonthsClamped(current, event.shiftKey ? 12 : 1); break;
    default: return;
  }
  event.preventDefault();
  next = clampDay(next, props.minDate, props.maxDate);
  focusedDate.value = next;
  revealDate(next);
  await nextTick();
  cellEls.get(dayKey(next))?.focus();
}
</script>

<template>
  <div
    role="group"
    :aria-label="ariaLabel"
    :class="clsx(
      styles.root,
      pill && styles.pill,
      rangeLayout && styles.rangeLayout,
      rangeLayout && monthCount === 2 && styles.twoUp,
    )"
  >
    <div v-if="rangeLayout && resolvedPresets.length > 0" :class="styles.presets">
      <QuickRangeOption
        v-for="preset in resolvedPresets"
        :key="preset.id"
        :class="styles.preset"
        :state="preset.id === activePresetId ? 'active' : 'default'"
        :border="preset.id === activePresetId"
        :aria-pressed="preset.id === activePresetId ? 'true' : 'false'"
        @click="handlePreset(preset)"
      >
        {{ preset.label }}
      </QuickRangeOption>
    </div>

    <div :class="rangeLayout ? styles.rangeContent : styles.plainContent">
      <div
        :class="rangeLayout
          ? clsx(styles.months, !footer && styles.monthsLast)
          : clsx(styles.headerSection, !footer && styles.headerSectionLast)"
      >
        <div
          v-for="(monthDate, monthIdx) in visibleMonths"
          :key="monthIdx"
          :class="rangeLayout ? styles.month : styles.plainContent"
        >
          <MonthSwitcher
            :class="styles.selector"
            :left-icon="true"
            :right-icon="true"
            :pill="!!pill"
            :shadow="!!shadow"
            :previous-label="previousMonthLabel"
            :next-label="nextMonthLabel"
            v-bind="dateSelectorProps ?? {}"
            @previous="handlePrevious"
            @next="handleNext"
          >
            <!-- Live region: the month change is announced after Prev / Next / PageUp / PageDown. -->
            <span :id="monthLabelId(monthIdx)" aria-live="polite">{{
              monthLabelFor(monthDate, monthIdx)
            }}</span>
          </MonthSwitcher>

          <div
            role="grid"
            :aria-labelledby="monthLabelId(monthIdx)"
            :aria-multiselectable="mode === 'range' || undefined"
            :class="styles.grid"
            @pointerleave="hoverDate = null"
          >
            <div :class="styles.weekdayRow" role="row">
              <span
                v-for="(label, i) in resolvedWeekdayLabels"
                :key="i"
                role="columnheader"
                :aria-label="weekdayFullNames[i]"
                :class="styles.weekdayCell"
              >
                {{ label }}
              </span>
            </div>

            <div
              v-for="(row, rowIdx) in grids[monthIdx]"
              :key="rowIdx"
              :class="styles.dayRow"
              role="row"
              :aria-hidden="row.every((cell) => cell.trailing) || undefined"
            >
              <div
                v-for="(cell, colIdx) in row"
                :key="colIdx"
                :role="cell.trailing ? undefined : 'none'"
                :class="clsx(
                  styles.dayCellSlot,
                  cell.trailing && styles.dayCellSlotPlaceholder,
                  !cell.inMonth && !cell.trailing && styles.dayCellSlotOutside,
                  isInBand(cell) && styles.inRange,
                  isInBand(cell) && isBandStart(cell) && styles.rangeStart,
                  isInBand(cell) && isBandEnd(cell) && styles.rangeEnd,
                  isPreviewCell(cell) && styles.inPreview,
                  isPreviewEdge(cell, 'lo') && styles.rangeStart,
                  isPreviewEdge(cell, 'hi') && styles.rangeEnd,
                )"
                :aria-hidden="cell.trailing || undefined"
                @pointerenter="handleCellHover(cell)"
              >
                <DayCell
                  :ref="(el) => registerCell(cell, el)"
                  role="gridcell"
                  :type="cellType(cell)"
                  :state="cellState(cell)"
                  :pill="!!pill"
                  :border="!!cellBorder"
                  :show-top-mark="markPlacement === 'top'"
                  :show-bottom-mark="markPlacement === 'bottom'"
                  :marked="isTodayCell(cell) && markedKeys.has(dayKey(cell.date))"
                  :tabindex="isTabbableCell(cell) ? 0 : -1"
                  :aria-pressed="undefined"
                  :aria-selected="cell.inMonth ? isSelectedCell(cell) : undefined"
                  :aria-label="dayLabelFormatter.format(cell.date)"
                  v-bind="dayCellProps ?? {}"
                  @focus="handleCellFocus(cell)"
                  @click="handleSelect(cell)"
                  @keydown="handleGridKeydown"
                >
                  {{ cell.day }}
                </DayCell>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div v-if="footer" :class="clsx(styles.footer, rangeLayout && styles.footerRange)">
        <div v-if="rangeLayout" :class="styles.footerRangeInfo">
          <span><slot name="rangeLabel">{{ rangeLabel }}</slot></span>{{ ' ' }}<span :class="styles.footerRangeValue">{{ rangeSummary }}</span>
        </div>
        <div :class="rangeLayout ? styles.footerActions : styles.plainContent">
          <FlatButton
            v-if="showTertiaryAction"
            variant="tertiary"
            intent="neutral"
            size="sm"
            :left-icon="false"
            :right-icon="false"
            :class="styles.footerReset"
            @click="handleReset"
          >
            <slot name="resetLabel">{{ resetLabel }}</slot>
          </FlatButton>
          <SkeuomorphicButton
            variant="secondary"
            intent="neutral"
            size="sm"
            :pill="pill"
            :left-icon="false"
            :right-icon="false"
            :class="styles.footerCancel"
            @click="handleCancel"
          >
            <slot name="cancelLabel">{{ cancelLabel }}</slot>
          </SkeuomorphicButton>
          <SkeuomorphicButton
            v-if="shadow"
            variant="primary"
            intent="brand"
            size="sm"
            :pill="pill"
            :left-icon="false"
            :right-icon="false"
            :class="styles.footerSave"
            @click="handleSave"
          >
            <slot name="saveLabel">{{ saveLabel }}</slot>
          </SkeuomorphicButton>
          <FlatButton
            v-else
            variant="primary"
            intent="brand"
            size="sm"
            :pill="pill"
            :left-icon="false"
            :right-icon="false"
            :class="styles.footerSave"
            @click="handleSave"
          >
            <slot name="saveLabel">{{ saveLabel }}</slot>
          </FlatButton>
        </div>
      </div>
    </div>
  </div>
</template>
