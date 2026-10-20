import {
  forwardRef,
  useEffect,
  useId,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { clsx } from 'clsx';
import { IconBase } from '../Icon/IconBase';
import { iconChevronLeft, iconChevronRight, type IconDefinition } from '@orvain/icons';
import { PaginationItem } from '../PaginationItem';
import { buildPaginationRange, keepPaginationFocus, type PaginationRangeItem } from '../Pagination/range';
import { useControllableState } from '../../internal/useControllableState';
import styles from '@orvain/styles/components/PaginationGroup/PaginationGroup.module.css';

/**
 * Figma "🧩 Group Type" axis — the layout / control family.
 * `01`–`05` = Pagination Group v1; `v2-01` = Pagination Group v2 / Type 01 —
 * "rows per page" segmented control. (The old `06` pill bar duplicated
 * <Pagination>; use `<Pagination variant="v2">` for Figma Group v2 / Type 02.)
 */
export type PaginationGroupType = '01' | '02' | '03' | '04' | '05' | 'v2-01';
/** Figma "📌 State" axis — which page is current (first / a middle / last). */
export type PaginationGroupState = 'firstActive' | 'allActive' | 'lastActive';

export interface PaginationGroupProps
  extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  /** Figma "🧩 Group Type" — 01 (icon nav) / 02 (chevron + jump) / 03 (Previous-Next text) / 04 (chevron + Go to) / 05 (skeuomorphic pill) / v2-01 (rows per page). */
  groupType?: PaginationGroupType;
  /** Current page (1-indexed, controlled). Pair with `onPageChange`. */
  page?: number;
  /** Initial page when uncontrolled. Falls back to the `state` preset. */
  defaultPage?: number;
  /** Total number of pages. Defaults to the Figma sample count (01: 10, 02–05: 26). */
  pageCount?: number;
  /** Fired when a page cell, Previous / Next / First / Last, the jump menu, Go or Enter picks a page. */
  onPageChange?: (page: number) => void;
  /** Figma "📌 State" preset — the initial page when neither `page` nor `defaultPage` is given (first / a middle page / last). */
  state?: PaginationGroupState;
  /** Type v2-01 only — selected rows per page (controlled). Pair with `onRowsPerPageChange`. */
  rowsPerPage?: number;
  /** Type v2-01 only — initial rows per page when uncontrolled. Default: the middle option. */
  defaultRowsPerPage?: number;
  /** Type v2-01 only — the options. Default `[5, 10, 20]` (Figma). */
  rowsPerPageOptions?: number[];
  /** Type v2-01 only — fired when a rows-per-page option is picked. */
  onRowsPerPageChange?: (rows: number) => void;
}

const TYPE_CLASS: Record<PaginationGroupType, string | undefined> = {
  '01': undefined, // hugs content
  '02': styles.type02,
  '03': styles.type03,
  '04': styles.type04,
  '05': styles.type05,
  'v2-01': styles.typeRows,
};

const DEFAULT_ROWS_OPTIONS = [5, 10, 20];

/** Figma's 12-unit nav-box arrows (drawn at 20px, 0.8 stroke → 1.33px). */
const NAV_ARROW_PATH = {
  prev: 'M7 3.5L4.85356 5.64645C4.65829 5.8417 4.65829 6.1583 4.85356 6.35355L7 8.5',
  next: 'M5 3.5L7.14645 5.64645C7.3417 5.8417 7.3417 6.1583 7.14645 6.35355L5 8.5',
  first: 'M5.75014 3L2.75014 6L5.75014 9M9.25014 3L6.25014 6L9.25014 9',
  last: 'M6.25014 3L9.25014 6L6.25014 9M2.75014 3L5.75014 6L2.75016 9',
} as const;

const NavArrow = ({ kind }: { kind: keyof typeof NAV_ARROW_PATH }) => (
  <svg width={20} height={20} viewBox="0 0 12 12" fill="none" aria-hidden="true" focusable="false">
    <path d={NAV_ARROW_PATH[kind]} stroke="currentColor" strokeWidth={0.8} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** Figma's field icon — a 16px rounded square with three list rows (colour from `.jumpIcon`). */
const FieldIcon = ({ className }: { className?: string | undefined }) => (
  <svg className={className} width={16} height={16} viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false">
    <path
      d="M11.3333 1.33333H4.66667C2.82572 1.33333 1.33333 2.82572 1.33333 4.66667V11.3333C1.33333 13.1743 2.82572 14.6667 4.66667 14.6667H11.3333C13.1743 14.6667 14.6667 13.1743 14.6667 11.3333V4.66667C14.6667 2.82572 13.1743 1.33333 11.3333 1.33333Z"
      stroke="currentColor"
    />
    <path
      d="M4 4.66667H4.66667M4 8H4.66667M6.66667 4.66667H12M6.66667 8H12M4 11.3333H4.66667M6.66667 11.3333H12"
      stroke="currentColor"
      strokeWidth={0.8}
      strokeLinecap="round"
    />
  </svg>
);

/** Figma's field chevron (colour from `.jumpChevron`). */
const FieldChevron = ({ className }: { className?: string | undefined }) => (
  <svg className={className} width={18} height={18} viewBox="0 0 18 18" fill="none" aria-hidden="true" focusable="false">
    <path
      d="M5.25 7.5L8.46968 10.7197C8.76255 11.0126 9.23745 11.0126 9.53032 10.7197L12.75 7.5"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Figma sample page count per layout (used when `pageCount` is omitted). */
function samplePageCount(groupType: PaginationGroupType): number {
  return groupType === '01' ? 10 : 26;
}

/** Figma "State" preset → page (the middle page is the one Figma highlights). */
function presetPage(groupType: PaginationGroupType, state: PaginationGroupState, total: number): number {
  if (state === 'firstActive') return 1;
  if (state === 'lastActive') return total;
  const middle: Partial<Record<PaginationGroupType, number>> = { '01': 2, '02': 4, '03': 3, '04': 3, '05': 12 };
  return Math.min(total, Math.max(1, middle[groupType] ?? Math.ceil(total / 2)));
}

/**
 * PaginationGroup — Figma "Pagination Group v1 [1.0]" (node 5284:1519) +
 * "Pagination Group v2 [1.0] / Type 01" (rows per page).
 *
 * A working, composed pagination bar: `groupType` picks the Figma layout,
 * `page` / `pageCount` / `onPageChange` drive it (controlled), or it keeps its
 * own page (uncontrolled, seeded by `defaultPage` or the `state` preset).
 * Page cells reuse <PaginationItem> and collapse with the same range helper
 * as <Pagination>; the nav / skeuomorphic / jump chrome is bespoke.
 */
export const PaginationGroup = forwardRef<HTMLElement, PaginationGroupProps>(
  (
    {
      groupType = '01',
      page,
      defaultPage,
      pageCount,
      onPageChange,
      state = 'firstActive',
      rowsPerPage,
      defaultRowsPerPage,
      rowsPerPageOptions = DEFAULT_ROWS_OPTIONS,
      onRowsPerPageChange,
      'aria-label': ariaLabel,
      className,
      ...rest
    },
    ref,
  ) => {
    const id = useId();
    const total = Math.max(1, Math.floor(pageCount ?? samplePageCount(groupType)));
    const preset = defaultPage ?? presetPage(groupType, state, total);

    // The picked page; `undefined` until the first pick, so the preset shows.
    const [pickedPage, setPickedPage, isPageControlled] = useControllableState<number | undefined>({
      value: page,
      defaultValue: undefined,
      onChange: (next) => {
        if (next !== undefined) onPageChange?.(next);
      },
      name: 'PaginationGroup page',
    });
    // Uncontrolled: fall back to the preset again when its inputs change (e.g. Storybook controls).
    useEffect(() => {
      if (!isPageControlled) setPickedPage(undefined);
    }, [preset, isPageControlled, setPickedPage]);
    const current = Math.min(Math.max(1, pickedPage ?? preset), total);

    const [currentRows, setRows] = useControllableState({
      value: rowsPerPage,
      defaultValue: () =>
        defaultRowsPerPage ?? rowsPerPageOptions[Math.floor(rowsPerPageOptions.length / 2)] ?? 10,
      onChange: onRowsPerPageChange,
      name: 'PaginationGroup rowsPerPage',
    });

    // Type 05 — the jump menu stages a page; "Go" commits it.
    const [pending, setPending] = useState(current);
    useEffect(() => setPending(current), [current]);

    const [typed, setTyped] = useState('');
    const goToInputRef = useRef<HTMLInputElement>(null);

    const go = (target: number) => {
      const next = Math.min(Math.max(1, Math.round(target)), total);
      if (next !== current) setPickedPage(next);
    };

    /** Prev / Next / First / Last — keep keyboard focus when the button becomes disabled. */
    const navClick = (target: number) => (event: MouseEvent<HTMLElement>) => {
      go(target);
      const trigger = event.currentTarget;
      requestAnimationFrame(() => keepPaginationFocus(trigger, trigger.closest('nav')));
    };

    const prevEnabled = current > 1;
    const nextEnabled = current < total;

    /* ── Element factories ── */

    const cell = (
      n: number,
      appearance: 'fillBlack' | 'outline' | 'fillWhite',
      pill: boolean,
      active = n === current,
      key = `n${n}`,
      ariaLabel = `Page ${n}`,
    ): ReactNode => (
      <PaginationItem
        key={key}
        type="number"
        appearance={appearance}
        pill={pill}
        active={active}
        label={String(n)}
        aria-label={ariaLabel}
        className={clsx(styles.cell)}
        onClick={() => go(n)}
      />
    );

    const ell = (key: string): ReactNode => (
      <span key={key} className={styles.cellEllipsis} aria-hidden="true">
        …
      </span>
    );

    const cells = (range: PaginationRangeItem[], appearance: 'fillBlack' | 'outline', pill: boolean): ReactNode[] =>
      range.map((it, i) => (typeof it === 'number' ? cell(it, appearance, pill) : ell(`${it}-${i}`)));

    const lbl = (key: string, text: string, active = false): ReactNode => (
      <span key={key} className={clsx(styles.staticLabel, active && styles.staticLabelActive)}>
        {text}
      </span>
    );

    const fieldLabel = (key: string, text: string, htmlFor: string): ReactNode => (
      <label key={key} htmlFor={htmlFor} className={clsx(styles.staticLabel, styles.staticLabelActive)}>
        {text}
      </label>
    );

    const flatNav = (key: string, kind: keyof typeof NAV_ARROW_PATH, enabled: boolean, label: string, target: number, edge = false): ReactNode => (
      <button
        key={key}
        type="button"
        className={clsx(styles.navBox, edge && styles.edgeNav)}
        disabled={!enabled}
        aria-label={label}
        onClick={navClick(target)}
      >
        <NavArrow kind={kind} />
      </button>
    );

    const textNav = (key: string, label: string, enabled: boolean, target: number): ReactNode => (
      <button key={key} type="button" className={styles.textNav} disabled={!enabled} onClick={navClick(target)}>
        {label}
      </button>
    );

    const skeuoNav = (key: string, icon: IconDefinition, enabled: boolean, label: string, target: number): ReactNode => (
      <button
        key={key}
        type="button"
        className={clsx(styles.skeuoNav, !enabled && styles.skeuoNavDisabled)}
        disabled={!enabled}
        aria-label={label}
        onClick={navClick(target)}
      >
        <IconBase icon={icon} size={20} aria-hidden="true" />
      </button>
    );

    /** Page-jump menu — a native <select> under the Figma field chrome (list icon, value, chevron). */
    const jump = (key: string, selectId: string, value: number, onPick: (n: number) => void, pill = false): ReactNode => (
      <span key={key} className={clsx(styles.jump, pill && styles.jumpPill)}>
        <FieldIcon className={styles.jumpIcon} />
        <span className={styles.jumpVal} aria-hidden="true">
          {value}
        </span>
        <FieldChevron className={styles.jumpChevron} />
        <select
          id={selectId}
          className={styles.jumpSelect}
          value={value}
          onChange={(e) => onPick(Number(e.target.value))}
        >
          {Array.from({ length: total }, (_, i) => (
            <option key={i + 1} value={i + 1}>
              {i + 1}
            </option>
          ))}
        </select>
      </span>
    );

    /**
     * Type 04 "Go to" dropdown field (Figma: list icon, "E.g. 12", chevron).
     * Type a page number + Enter, or open the page list (chevron / ArrowDown)
     * and pick one — picking jumps straight away.
     */
    const goToField = (key: string, inputId: string): ReactNode => (
      <span key={key} className={styles.goToField}>
        <FieldIcon className={styles.jumpIcon} />
        <input
          ref={goToInputRef}
          id={inputId}
          className={styles.goToInput}
          inputMode="numeric"
          pattern="[0-9]*"
          size={4}
          placeholder="E.g. 12"
          list={`${inputId}-pages`}
          autoComplete="off"
          value={typed}
          onChange={(e) => {
            const digits = e.target.value.replace(/\D/g, '');
            const { inputType } = e.nativeEvent as Event & { inputType?: string };
            // A pick from the page list (not typing) commits immediately.
            const picked = inputType === undefined || inputType === 'insertReplacementText';
            if (picked && digits !== '') {
              go(Number(digits));
              setTyped('');
              return;
            }
            setTyped(digits);
          }}
          onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => {
            if (e.key !== 'Enter' || typed === '') return;
            e.preventDefault();
            go(Number(typed));
            setTyped('');
          }}
        />
        <datalist id={`${inputId}-pages`}>
          {Array.from({ length: total }, (_, i) => (
            <option key={i + 1} value={i + 1} />
          ))}
        </datalist>
        <span
          className={styles.goToChevron}
          aria-hidden="true"
          onMouseDown={(e) => {
            // Mouse shortcut to the page list; keyboard users use ArrowDown in the field.
            e.preventDefault();
            const input = goToInputRef.current;
            if (!input) return;
            input.focus();
            try {
              input.showPicker?.();
            } catch {
              /* showPicker unsupported for datalist inputs in this browser — focus is enough */
            }
          }}
        >
          <FieldChevron className={styles.jumpChevron} />
        </span>
      </span>
    );

    const right = (children: ReactNode): ReactNode => (
      <div key="right" className={styles.rightContent}>
        {children}
      </div>
    );

    const pageOf = `Page ${current} of ${total}`;
    const jumpId = `${id}-jump`;

    const buildSlots = (): ReactNode => {
      if (groupType === '01') {
        return [
          flatNav('first', 'first', prevEnabled, 'First page', 1, true),
          flatNav('prev', 'prev', prevEnabled, 'Previous page', current - 1),
          ...cells(buildPaginationRange(current, total, 0, 1), 'fillBlack', false),
          flatNav('next', 'next', nextEnabled, 'Next page', current + 1),
          flatNav('last', 'last', nextEnabled, 'Last page', total, true),
        ];
      }

      if (groupType === '02') {
        return [
          flatNav('prev', 'prev', prevEnabled, 'Previous page', current - 1),
          cell(current, 'fillBlack', false, true, 'current'),
          lbl('of', 'of'),
          // Total-pages cell — a shortcut to the last page (never flagged current).
          cell(total, 'fillBlack', false, false, 'total', `Last page, ${total}`),
          flatNav('next', 'next', nextEnabled, 'Next page', current + 1),
          lbl('pl', pageOf),
          right([fieldLabel('p', 'Page', jumpId), jump('j', jumpId, current, go), lbl('of2', `of ${total}`, true)]),
        ];
      }

      if (groupType === '03' || groupType === '04') {
        const range = cells(buildPaginationRange(current, total, 0, 1), 'fillBlack', false);
        const inputId = `${id}-goto`;
        return [
          groupType === '03'
            ? textNav('prev', 'Previous', prevEnabled, current - 1)
            : flatNav('prev', 'prev', prevEnabled, 'Previous page', current - 1),
          ...range,
          groupType === '03'
            ? textNav('next', 'Next', nextEnabled, current + 1)
            : flatNav('next', 'next', nextEnabled, 'Next page', current + 1),
          lbl('pl', pageOf),
          groupType === '03'
            ? right([fieldLabel('p', 'Page', jumpId), jump('j', jumpId, current, go), lbl('of2', `of ${total}`, true)])
            : right([fieldLabel('g', 'Go to', inputId), goToField('ph', inputId)]),
        ];
      }

      if (groupType === '05') {
        return [
          skeuoNav('prev', iconChevronLeft, prevEnabled, 'Previous page', current - 1),
          <div key="pc" className={styles.pillContainer}>
            {cells(buildPaginationRange(current, total, 1, 1), 'outline', true)}
          </div>,
          skeuoNav('next', iconChevronRight, nextEnabled, 'Next page', current + 1),
          right([
            fieldLabel('g', 'Go to page:', jumpId),
            jump('j', jumpId, pending, setPending, true),
            <button
              key="go"
              type="button"
              className={clsx(styles.goBtn, pending === current && styles.goBtnDisabled)}
              disabled={pending === current}
              onClick={(e) => {
                go(pending);
                const origin = e.currentTarget;
                requestAnimationFrame(() => keepPaginationFocus(origin, origin.closest('nav')));
              }}
            >
              Go
            </button>,
          ]),
        ];
      }

      return null;
    };

    if (groupType === 'v2-01') {
      // Figma "Pagination Group v2 / Type 01" — rows-per-page segmented control.
      return (
        <div
          ref={ref as Ref<HTMLDivElement>}
          role="group"
          aria-label={ariaLabel ?? 'Rows per page'}
          className={clsx(styles.root, TYPE_CLASS[groupType], className)}
          {...rest}
        >
          {rowsPerPageOptions.map((n) => (
            <button
              key={n}
              type="button"
              className={clsx(styles.rowsOption, n === currentRows && styles.rowsOptionSelected)}
              aria-pressed={n === currentRows}
              aria-label={`${n} rows`}
              onClick={() => setRows(n)}
            >
              {n === currentRows ? `${n} rows` : n}
            </button>
          ))}
        </div>
      );
    }

    return (
      <nav
        ref={ref}
        aria-label={ariaLabel ?? 'Pagination'}
        className={clsx(styles.root, TYPE_CLASS[groupType], className)}
        {...rest}
      >
        {buildSlots()}
      </nav>
    );
  },
);

PaginationGroup.displayName = 'PaginationGroup';
