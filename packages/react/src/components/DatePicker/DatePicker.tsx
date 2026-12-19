import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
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
  weekdayLabels as localeWeekdayLabels,
  type OrvainTranslate,
  enCommon,
  enDatesDatePicker,
  enDatesShared,
} from '@orvain/utils';
import { MonthSwitcher, type MonthSwitcherProps } from '../MonthSwitcher';
import { DayCell, type DayCellProps, type DayCellType } from '../DayCell';
import { FlatButton } from '../FlatButton';
import { QuickRangeOption } from '../QuickRangeOption';
import { useControllableState } from '../../internal/useControllableState';
import { useMessages } from '../../internal/useMessages';
import { useNow } from '../../internal/useNow';
import { Text } from '../Text';
import styles from '@orvain/styles/components/DatePicker/DatePicker.module.css';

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

export interface DatePickerProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'onSelect' | 'defaultValue'> {
  /** Figma "Type" axis. `'single'` selects one date; `'range'` selects a start + end date. Default `'single'`. */
  mode?: DatePickerMode;
  /** Controlled month being displayed. If omitted, the picker manages its own. */
  month?: Date;
  /** Initial month for uncontrolled use. Ignored when `month` is provided. */
  defaultMonth?: Date;
  /** Controlled selected date — Figma "active" Day Cell. Ignored when `mode='range'`. */
  value?: Date | null;
  /** Initial selection for uncontrolled use. Ignored when `value` is provided. */
  defaultValue?: Date | null;
  /** Range mode — controlled range. */
  range?: DatePickerRange;
  /** Range mode — initial range for uncontrolled use. Ignored when `range` is provided. */
  defaultRange?: DatePickerRange;
  /** Earliest selectable date (inclusive). Cells before this render disabled. */
  minDate?: Date;
  /** Latest selectable date (inclusive). Cells after this render disabled. */
  maxDate?: Date;
  /** Return `true` to disable a day: it renders disabled, can't be picked, and keyboard navigation skips it. */
  isDateDisabled?: (date: Date) => boolean;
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
  /** Override the month label (default formatted with `Intl.DateTimeFormat`, e.g. "February 2026"). */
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
  /** No panel (border, fill, radius, shadow, padding): for a calendar open inside a card that draws its own surface. */
  bare?: boolean;
  /** Reset button label. Default `common.reset` ("Reset"). */
  resetLabel?: ReactNode;
  /** Cancel button label. Default `common.cancel` ("Cancel"). */
  cancelLabel?: ReactNode;
  /** Save button label. Default `common.save` ("Save"). */
  saveLabel?: ReactNode;
  /** Accessible label for the previous-month nav button. Default `dates.shared.previousMonth` ("Previous month"). */
  previousMonthLabel?: string;
  /** Accessible label for the next-month nav button. Default `dates.shared.nextMonth` ("Next month"). */
  nextMonthLabel?: string;
  /** Fires when the user advances to the previous month (controlled or not). */
  onPreviousMonth?: (newMonth: Date) => void;
  /** Fires when the user advances to the next month (controlled or not). */
  onNextMonth?: (newMonth: Date) => void;
  /** Fires on every day click with the picked date (also stored internally
   *  when uncontrolled). With the footer, Save is reported separately through
   *  `onSave`. Ignored when `mode='range'`. */
  onValueChange?: (value: Date, details: { source: 'day' }) => void;
  /** Range mode — fires whenever a day click or a preset changes the range.
   *  Either end may be `null` mid-selection. */
  onRangeChange?: (range: DatePickerRange, details: DatePickerRangeChangeDetails) => void;
  onReset?: () => void;
  onCancel?: () => void;
  onSave?: () => void;
  /** Overrides forwarded to the inner `<DayCell>`.
   *  @example <DatePicker dayCellProps={{ state: 'default', pill: true }} /> */
  dayCellProps?: Partial<DayCellProps>;
  /** Overrides forwarded to the inner `<MonthSwitcher>`.
   *  @example <DatePicker dateSelectorProps={{ pill: true, shadow: true }} /> */
  dateSelectorProps?: Partial<MonthSwitcherProps>;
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
  /** Range mode — leading label of the footer range summary. Default `dates.shared.range` ("Range:"). */
  rangeLabel?: ReactNode;
}

export interface DatePickerPreset {
  /** Stable identifier. */
  id: string;
  /** Label rendered in the preset button. */
  label: ReactNode;
  /** Resolves the `[start, end]` range for the given "today". */
  getRange: (today: Date) => [Date, Date];
}

const EMPTY_RANGE: DatePickerRange = { start: null, end: null };

const defaultPresets = (t: OrvainTranslate): ReadonlyArray<DatePickerPreset> => [
  { id: 'today', label: t('common.today'), getRange: (day) => [day, day] },
  { id: 'last-7-days', label: t('dates.shared.last7Days'), getRange: (day) => [addDays(day, -6), day] },
  { id: 'last-30-days', label: t('dates.shared.last30Days'), getRange: (day) => [addDays(day, -29), day] },
  { id: 'last-3-months', label: t('dates.shared.last3Months'), getRange: (day) => [addMonthsClamped(day, -3), day] },
  { id: 'last-12-months', label: t('dates.shared.last12Months'), getRange: (day) => [addMonthsClamped(day, -12), day] },
  { id: 'month-to-date', label: t('dates.shared.monthToDate'), getRange: (day) => [startOfMonth(day), day] },
  { id: 'year-to-date', label: t('dates.shared.yearToDate'), getRange: (day) => [new Date(day.getFullYear(), 0, 1), day] },
  { id: 'all-time', label: t('dates.shared.allTime'), getRange: (day) => [new Date(2000, 0, 1), day] },
];

export const DatePicker = forwardRef<HTMLDivElement, DatePickerProps>(
  (
    {
      mode = 'single',
      month: monthProp,
      defaultMonth,
      value: valueProp,
      defaultValue = null,
      range: rangeProp,
      defaultRange,
      minDate,
      maxDate,
      isDateDisabled,
      markedDates,
      markPlacement = 'top',
      today: todayProp,
      fixedWeeks = false,
      cellBorder = false,
      weekStartsOn = 1,
      monthLabel,
      weekdayLabels,
      locale = 'en-US',
      footer = true,
      showTertiaryAction = true,
      pill = false,
      shadow = false,
      bare = false,
      resetLabel: resetLabelProp,
      cancelLabel: cancelLabelProp,
      saveLabel: saveLabelProp,
      'aria-label': ariaLabelProp,
      previousMonthLabel: previousMonthLabelProp,
      nextMonthLabel: nextMonthLabelProp,
      onPreviousMonth,
      onNextMonth,
      onValueChange,
      onRangeChange,
      onReset,
      onCancel,
      onSave,
      className,
      dayCellProps,
      dateSelectorProps,
      months: monthsProp,
      presets: presetsProp,
      rangeLabel: rangeLabelProp,
      ...rest
    },
    ref,
  ) => {
    const t = useMessages(enCommon, enDatesDatePicker, enDatesShared);
    const resetLabel = resetLabelProp === undefined ? t('common.reset') : resetLabelProp;
    const cancelLabel = cancelLabelProp === undefined ? t('common.cancel') : cancelLabelProp;
    const saveLabel = saveLabelProp === undefined ? t('common.save') : saveLabelProp;
    const ariaLabel = ariaLabelProp ?? t('dates.datePicker.label');
    const previousMonthLabel = previousMonthLabelProp ?? t('dates.shared.previousMonth');
    const nextMonthLabel = nextMonthLabelProp ?? t('dates.shared.nextMonth');
    const rangeLabel = rangeLabelProp === undefined ? t('dates.shared.range') : rangeLabelProp;
    const monthId = `orvain-datepicker-${useId()}-month`;
    const { now } = useNow(todayProp ?? undefined);
    // Unset until the user pages, so an uncontrolled picker opens on the current month once the clock is read.
    const [storedMonth, setMonth] = useControllableState<Date | null>({
      value: monthProp,
      defaultValue: defaultMonth ?? null,
      name: 'DatePicker month',
    });
    const [selectedDate, setSelectedDate] = useControllableState<Date | null>({
      value: valueProp,
      defaultValue,
      name: 'DatePicker value',
    });
    const [range, setRange] = useControllableState<DatePickerRange>({
      value: rangeProp,
      defaultValue: defaultRange ?? EMPTY_RANGE,
      name: 'DatePicker range',
    });
    const rangeStart = range.start;
    const rangeEnd = range.end;
    // Roving-tabindex target (APG date-picker grid). `null` = derive it.
    const [focusedDate, setFocusedDate] = useState<Date | null>(null);
    const [hoverDate, setHoverDate] = useState<Date | null>(null);
    const focusPendingRef = useRef(false);
    const cellRefs = useRef(new Map<string, HTMLButtonElement>());

    const month = storedMonth ?? now;
    const today = todayProp === null ? null : now;
    const isRangeMode = mode === 'range';
    const monthCount = monthsProp ?? (isRangeMode ? 2 : 1);
    const presets = isRangeMode ? presetsProp ?? defaultPresets(t) : [];
    // Figma Range Picker layout: preset rail + side-by-side months + "Range:" footer.
    const rangeLayout = isRangeMode && (monthCount === 2 || presets.length > 0);
    const [activePresetId, setActivePresetId] = useState<string | null>(null);
    // Last committed (Saved) value for uncontrolled Cancel; starts at the defaults.
    const committedRef = useRef({ date: defaultValue, range: defaultRange ?? EMPTY_RANGE });
    // A band is only drawn once both ends exist and differ.
    const hasFullRange =
      isRangeMode &&
      rangeStart != null &&
      rangeEnd != null &&
      !isSameDay(rangeStart, rangeEnd);

    // Range preview: while the end is pending, the hovered / focused day acts
    // as a provisional end and the days in between get the band.
    const previewEnd =
      isRangeMode && rangeStart != null && rangeEnd == null
        ? hoverDate ?? focusedDate
        : null;
    const previewActive =
      previewEnd != null && rangeStart != null && !isSameDay(previewEnd, rangeStart);
    const previewLo =
      previewActive && isBeforeDay(previewEnd!, rangeStart!) ? previewEnd! : rangeStart;
    const previewHi =
      previewActive && isBeforeDay(previewEnd!, rangeStart!) ? rangeStart : previewEnd;

    // Track latest month in a ref so consecutive rapid nav clicks (no
    // re-render between them) advance from the freshest value instead
    // of the stale closure capture.
    const monthRef = useRef(month);
    monthRef.current = month;

    // Displayed months: the first one, then the following month(s).
    const visibleMonths = useMemo(
      () => Array.from({ length: monthCount }, (_, i) => shiftMonth(month, i)),
      [month, monthCount],
    );
    const monthLabelFor = (m: Date, index: number) =>
      index === 0 && monthLabel ? monthLabel : formatMonthLabel(m, locale);
    const isVisibleMonth = (d: Date) => visibleMonths.some((m) => isSameMonth(m, d));

    const resolvedWeekdayLabels = useMemo(
      () =>
        weekdayLabels && weekdayLabels.length === 7
          ? [...weekdayLabels]
          : localeWeekdayLabels(weekStartsOn, locale).map((l) => l.charAt(0).toLocaleUpperCase(locale) + l.slice(1)),
      [weekdayLabels, weekStartsOn, locale],
    );

    const weekdayFullNames = useMemo(
      () => localeWeekdayLabels(weekStartsOn, locale, 'long'),
      [weekStartsOn, locale],
    );

    const dayLabelFormatter = useMemo(
      () => new Intl.DateTimeFormat(locale, { dateStyle: 'full' }),
      [locale],
    );

    const grids = useMemo(
      () =>
        visibleMonths.map((m) => monthGridCells(m, weekStartsOn, fixedWeeks)),
      [visibleMonths, weekStartsOn, fixedWeeks],
    );

    // Out of [minDate, maxDate] or vetoed by the caller's `isDateDisabled`.
    const isDayDisabled = useCallback(
      (d: Date) => isDayOutOfRange(d, minDate, maxDate) || (isDateDisabled?.(d) ?? false),
      [minDate, maxDate, isDateDisabled],
    );

    const markedKeys = useMemo(() => {
      if (!markedDates || markedDates.length === 0) return new Set<string>();
      const s = new Set<string>();
      for (const d of markedDates) s.add(dayKey(d));
      return s;
    }, [markedDates]);

    // The one day cell that sits in the Tab order: the last keyboard-focused
    // day, else the selection, else today, else the first selectable day.
    const isSelectable = (d: Date) =>
      isVisibleMonth(d) && !isDayDisabled(d);
    const selectionAnchor = isRangeMode ? rangeStart : selectedDate;
    let tabbableDate: Date | null = null;
    for (const candidate of [focusedDate, selectionAnchor, today]) {
      if (candidate && isSelectable(candidate)) {
        tabbableDate = candidate;
        break;
      }
    }
    if (!tabbableDate) {
      tabbableDate =
        grids
          .flat(2)
          .find((c) => c.inMonth && isSelectable(c.date))?.date ?? null;
    }

    useEffect(() => {
      if (!focusPendingRef.current || !focusedDate) return;
      const el = cellRefs.current.get(dayKey(focusedDate));
      if (el) {
        focusPendingRef.current = false;
        el.focus();
      }
    });

    const goToMonth = useCallback(
      (target: Date) => {
        const current = monthRef.current;
        if (isSameMonth(current, target)) return;
        const next = startOfMonth(target);
        monthRef.current = next;
        setMonth(next);
        if (isBeforeDay(next, current)) onPreviousMonth?.(next);
        else onNextMonth?.(next);
      },
      [setMonth, onPreviousMonth, onNextMonth],
    );

    /** Scrolls the displayed month(s) just enough to make `target` visible. */
    const revealDate = useCallback(
      (target: Date) => {
        const current = monthRef.current;
        for (let i = 0; i < monthCount; i += 1) {
          if (isSameMonth(shiftMonth(current, i), target)) return;
        }
        goToMonth(
          isBeforeDay(target, current)
            ? startOfMonth(target)
            : shiftMonth(target, -(monthCount - 1)),
        );
      },
      [goToMonth, monthCount],
    );

    const handleSelect = useCallback(
      (date: Date) => {
        if (isDayDisabled(date)) return;
        setSelectedDate(date);
        onValueChange?.(date, { source: 'day' });
      },
      [setSelectedDate, onValueChange, isDayDisabled],
    );

    const handleRangeSelect = useCallback(
      (date: Date) => {
        if (isDayDisabled(date)) return;
        setActivePresetId(null);

        let nextStart: Date;
        let nextEnd: Date | null;

        if (rangeStart == null || rangeEnd != null) {
          // No range yet, or a complete range already exists — start fresh.
          nextStart = date;
          nextEnd = null;
        } else if (isBeforeDay(date, rangeStart)) {
          // Picking an earlier date than the current start swaps the anchor.
          nextStart = date;
          nextEnd = rangeStart;
        } else {
          nextStart = rangeStart;
          nextEnd = date;
        }

        const next = { start: nextStart, end: nextEnd };
        setRange(next);
        onRangeChange?.(next, { source: 'day' });
      },
      [
        rangeStart,
        rangeEnd,
        setRange,
        onRangeChange,
        isDayDisabled,
      ],
    );

    // Preset click: select the range, show the month(s) that contain it.
    const handlePreset = (preset: DatePickerPreset) => {
      const base = today ?? now;
      const [rawStart, rawEnd] = preset.getRange(
        new Date(base.getFullYear(), base.getMonth(), base.getDate()),
      );
      const nextStart = clampDay(rawStart, minDate, maxDate);
      const nextEnd = clampDay(rawEnd, minDate, maxDate);
      setRange({ start: nextStart, end: nextEnd });
      setActivePresetId(preset.id);
      // Two-up: start month on the left unless the range is longer than the
      // visible window, then end it on the last visible month.
      const span =
        (nextEnd.getFullYear() - nextStart.getFullYear()) * 12 +
        (nextEnd.getMonth() - nextStart.getMonth());
      goToMonth(
        span < monthCount
          ? startOfMonth(nextStart)
          : shiftMonth(nextEnd, -(monthCount - 1)),
      );
      onRangeChange?.({ start: nextStart, end: nextEnd }, { source: 'preset', presetId: preset.id });
    };

    const handlePrevious = useCallback(() => {
      const next = shiftMonth(monthRef.current, -1);
      monthRef.current = next;
      setMonth(next);
      onPreviousMonth?.(next);
    }, [setMonth, onPreviousMonth]);

    const handleNext = useCallback(() => {
      const next = shiftMonth(monthRef.current, 1);
      monthRef.current = next;
      setMonth(next);
      onNextMonth?.(next);
    }, [setMonth, onNextMonth]);

    // WAI-ARIA APG date-picker grid keys. Enter / Space stay native (button).
    const handleGridKeyDown = (event: KeyboardEvent<HTMLElement>) => {
      if (!tabbableDate) return;
      const current = tabbableDate;
      const weekOffset = (current.getDay() - weekStartsOn + 7) % 7;
      let next: Date;
      // Two-up: crossing the seam moves along the same visual row, i.e. from
      // the left grid's last column to the right grid's first column (and back).
      const seam = (fromGrid: number, fromCol: number, toGrid: number, toCol: number) => {
        const src = grids[fromGrid];
        const dst = grids[toGrid];
        if (!src || !dst || !isSameMonth(current, visibleMonths[fromGrid]!)) return null;
        if (weekOffset !== fromCol) return null;
        const rowIdx = src.findIndex((row) => row[fromCol]?.inMonth && isSameDay(row[fromCol]!.date, current));
        const target = dst[rowIdx]?.[toCol];
        return target?.inMonth ? target.date : null;
      };
      switch (event.key) {
        case 'ArrowRight': next = (monthCount === 2 ? seam(0, 6, 1, 0) : null) ?? addDays(current, 1); break;
        case 'ArrowLeft':  next = (monthCount === 2 ? seam(1, 0, 0, 6) : null) ?? addDays(current, -1); break;
        case 'ArrowDown':  next = addDays(current, 7); break;
        case 'ArrowUp':    next = addDays(current, -7); break;
        case 'Home':       next = addDays(current, -weekOffset); break;
        case 'End':        next = addDays(current, 6 - weekOffset); break;
        case 'PageUp':     next = addMonthsClamped(current, event.shiftKey ? -12 : -1); break;
        case 'PageDown':   next = addMonthsClamped(current, event.shiftKey ? 12 : 1); break;
        default: return;
      }
      event.preventDefault();
      next = clampDay(next, minDate, maxDate);
      if (isDateDisabled) {
        // Skip caller-disabled days: keep stepping in the travel direction
        // (bounded by one year), else stay put.
        const dir = isBeforeDay(next, current) ? -1 : 1;
        const step = event.key === 'ArrowUp' || event.key === 'ArrowDown' ? 7 : 1;
        let probe = next;
        let guard = 0;
        while (isDayDisabled(probe) && guard++ < 400) probe = addDays(probe, dir * step);
        if (isDayDisabled(probe)) return;
        next = probe;
      }
      focusPendingRef.current = true;
      setFocusedDate(next);
      revealDate(next);
    };

    const renderMonth = (monthDate: Date, monthIdx: number) => {
      const grid = grids[monthIdx]!;
      const labelId = monthIdx === 0 ? monthId : `${monthId}-${monthIdx}`;
      return (
        <>
          <MonthSwitcher
            className={styles.selector}
            leftIcon
            rightIcon
            pill={pill}
            previousLabel={previousMonthLabel}
            nextLabel={nextMonthLabel}
            onPrevious={handlePrevious}
            onNext={handleNext} {...dateSelectorProps}
          >
            {/* Live region: the month change is announced after Prev / Next / PageUp / PageDown. */}
            <span id={labelId} aria-live="polite">
              {monthLabelFor(monthDate, monthIdx)}
            </span>
          </MonthSwitcher>

          <div
            role="grid"
            aria-labelledby={labelId}
            aria-multiselectable={isRangeMode || undefined}
            className={styles.grid}
            onPointerLeave={() => setHoverDate(null)}
          >
            <div className={styles.weekdayRow} role="row">
              {resolvedWeekdayLabels.map((label, i) => (
                <Text
                  key={i}
                  as="span"
                  size={12}
                  tone="secondary"
                  align="center"
                  role="columnheader"
                  aria-label={weekdayFullNames[i]}
                  className={styles.weekdayCell}
                >
                  {label}
                </Text>
              ))}
            </div>

            {grid.map((row, rowIdx) => (
              <div
                key={rowIdx}
                className={styles.dayRow}
                role="row"
                // A padding week (fixedWeeks) holds only invisible placeholders: hide the row.
                aria-hidden={row.every((cell) => cell.trailing) || undefined}
              >
                {row.map((cell, colIdx) => {
                  const outOfBounds =
                    cell.inMonth && isDayDisabled(cell.date);

                  const isRangeStart =
                    isRangeMode &&
                    cell.inMonth &&
                    rangeStart != null &&
                    isSameDay(cell.date, rangeStart);
                  const isRangeEnd =
                    isRangeMode &&
                    cell.inMonth &&
                    rangeEnd != null &&
                    isSameDay(cell.date, rangeEnd);
                  const isInRange =
                    hasFullRange &&
                    cell.inMonth &&
                    !isRangeStart &&
                    !isRangeEnd &&
                    !isBeforeDay(cell.date, rangeStart!) &&
                    isBeforeDay(cell.date, rangeEnd!);

                  const isSelected =
                    !isRangeMode &&
                    cell.inMonth &&
                    selectedDate != null &&
                    isSameDay(cell.date, selectedDate);

                  const key = dayKey(cell.date);
                  const isToday =
                    cell.inMonth && today != null && isSameDay(cell.date, today);
                  const isMarked = cell.inMonth && markedKeys.has(key);
                  const cellType: DayCellType = isToday
                    ? 'today'
                    : isInRange
                      ? 'range'
                      : isMarked
                        ? 'marked'
                        : 'basic';
                  const cellState =
                    outOfBounds
                      ? 'disabled'
                      : isSelected || isRangeStart || isRangeEnd
                        ? 'active'
                        : cell.inMonth
                          ? 'default'
                          : 'disabled';
                  const isTabbable =
                    tabbableDate != null &&
                    cell.inMonth &&
                    isSameDay(cell.date, tabbableDate);
                  // Leading outside-month days that fall inside the range keep
                  // the band (Figma 4916:11164) but stay muted (#CBCBCB, disabled).
                  const outsideInBand =
                    hasFullRange &&
                    !cell.inMonth &&
                    !cell.trailing &&
                    !isBeforeDay(cell.date, rangeStart!) &&
                    !isBeforeDay(rangeEnd!, cell.date);
                  const inBand =
                    (hasFullRange && (isInRange || isRangeStart || isRangeEnd)) ||
                    outsideInBand;
                  const bandStart =
                    outsideInBand && isSameDay(cell.date, rangeStart!);
                  const bandEnd = outsideInBand && isSameDay(cell.date, rangeEnd!);
                  const inPreview =
                    previewActive &&
                    cell.inMonth &&
                    !outOfBounds &&
                    !isBeforeDay(cell.date, previewLo!) &&
                    !isBeforeDay(previewHi!, cell.date);

                  return (
                    <div
                      key={colIdx}
                      // A trailing placeholder is hidden, so it takes no role.
                      role={cell.trailing ? undefined : 'none'}
                      className={clsx(
                        styles.dayCellSlot,
                        cell.trailing && styles.dayCellSlotPlaceholder,
                        !cell.inMonth && !cell.trailing && styles.dayCellSlotOutside,
                        inBand && styles.inRange,
                        inBand && (isRangeStart || bandStart) && styles.rangeStart,
                        inBand && (isRangeEnd || bandEnd) && styles.rangeEnd,
                        inPreview && styles.inPreview,
                        inPreview && isSameDay(cell.date, previewLo!) && styles.rangeStart,
                        inPreview && isSameDay(cell.date, previewHi!) && styles.rangeEnd,
                      )}
                      onPointerEnter={
                        isRangeMode && cell.inMonth && !outOfBounds
                          ? () => setHoverDate(cell.date)
                          : undefined
                      }
                      aria-hidden={cell.trailing || undefined}
                    >
                      <DayCell
                        ref={(el) => {
                          // Only in-month cells are registered: the same date can
                          // appear as an outside day in the neighbouring grid.
                          if (!cell.inMonth) return;
                          if (el) cellRefs.current.set(key, el);
                          else cellRefs.current.delete(key);
                        }}
                        role="gridcell"
                        type={cellType}
                        state={cellState}
                        pill={pill}
                        border={cellBorder}
                        showTopMark={markPlacement === 'top'}
                        showBottomMark={markPlacement === 'bottom'}
                        marked={isToday && isMarked}
                        tabIndex={isTabbable ? 0 : -1}
                        aria-pressed={undefined}
                        aria-selected={
                          cell.inMonth
                            ? isSelected || isRangeStart || isRangeEnd || isInRange
                            : undefined
                        }
                        onFocus={
                          cell.inMonth ? () => setFocusedDate(cell.date) : undefined
                        }
                        onClick={
                          cell.inMonth && !outOfBounds
                            ? () =>
                                isRangeMode
                                  ? handleRangeSelect(cell.date)
                                  : handleSelect(cell.date)
                            : undefined
                        }
                        aria-label={dayLabelFormatter.format(cell.date)} {...dayCellProps}
                        onKeyDown={(event) => {
                          dayCellProps?.onKeyDown?.(event);
                          if (!event.isPropagationStopped()) handleGridKeyDown(event);
                        }}
                      >
                        {cell.day}
                      </DayCell>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </>
      );
    };

    const handleReset = () => {
      setActivePresetId(null);
      setSelectedDate(null);
      setRange(EMPTY_RANGE);
      onReset?.();
    };
    const handleCancel = () => {
      setActivePresetId(null);
      const c = committedRef.current;
      setSelectedDate(c.date);
      setRange(c.range);
      onCancel?.();
    };
    const handleSave = () => {
      committedRef.current = { date: selectedDate ?? null, range };
      onSave?.();
    };

    // One size and the pill shape for the three footer buttons (no `--btn-*`
    // repaint). `44` is the touch-target step; the raised (shadow) face only
    // exists up to `sm`, so that mode uses `sm` for all three.
    const footerSize = shadow ? 'sm' : '44';
    const footerButtons = (
      <>
        {showTertiaryAction && (
          <FlatButton
            variant="tertiary"
            intent="neutral"
            size={footerSize}
            pill
            leftIcon={false}
            rightIcon={false}
            className={styles.footerReset}
            onClick={handleReset}
          >
            {resetLabel}
          </FlatButton>
        )}
        <FlatButton
          {...(shadow ? { depth: 'raised' as const } : {})}
          variant="secondary"
          intent="neutral"
          size={footerSize}
          pill
          leftIcon={false}
          rightIcon={false}
          className={styles.footerCancel}
          onClick={handleCancel}
        >
          {cancelLabel}
        </FlatButton>
        <FlatButton
          {...(shadow ? { depth: 'raised' as const } : {})}
          variant="primary"
          intent="brand"
          size={footerSize}
          pill
          leftIcon={false}
          rightIcon={false}
          className={styles.footerSave}
          onClick={handleSave}
        >
          {saveLabel}
        </FlatButton>
      </>
    );

    const footerEl = footer && (
      <div className={clsx(styles.footer, rangeLayout && styles.footerRange)}>
        {rangeLayout && (
          <div className={styles.footerRangeInfo}>
            <span>{rangeLabel}</span>{' '}
            <span className={styles.footerRangeValue}>
              {rangeStart && rangeEnd
                ? `${formatShortDate(rangeStart, locale)} - ${formatShortDate(rangeEnd, locale)}`
                : rangeStart
                  ? formatShortDate(rangeStart, locale)
                  : '—'}
            </span>
          </div>
        )}
        {rangeLayout ? (
          <div className={styles.footerActions}>{footerButtons}</div>
        ) : (
          footerButtons
        )}
      </div>
    );

    return (
      <div
        ref={ref}
        role="group"
        aria-label={ariaLabel}
        className={clsx(
          styles.root,
          pill && styles.pill,
          bare && styles.bare,
          rangeLayout && styles.rangeLayout,
          rangeLayout && monthCount === 2 && styles.twoUp,
          className,
        )}
        {...rest}
      >
        {rangeLayout ? (
          <>
            {presets.length > 0 && (
              <div className={styles.presets}>
                {presets.map((preset) => (
                  <QuickRangeOption
                    key={preset.id}
                    className={styles.preset}
                    state={preset.id === activePresetId ? 'active' : 'default'}
                    border={preset.id === activePresetId}
                    aria-pressed={preset.id === activePresetId}
                    onClick={() => handlePreset(preset)}
                  >
                    {preset.label}
                  </QuickRangeOption>
                ))}
              </div>
            )}
            <div className={styles.rangeContent}>
              <div className={styles.months}>
                {visibleMonths.map((m, i) => (
                  <div key={i} className={styles.month}>
                    {renderMonth(m, i)}
                  </div>
                ))}
              </div>
              {footerEl}
            </div>
          </>
        ) : (
          <>
            <div className={styles.headerSection}>
              {renderMonth(visibleMonths[0]!, 0)}
            </div>
            {footerEl}
          </>
        )}
      </div>
    );
  },
);

DatePicker.displayName = 'DatePicker';
