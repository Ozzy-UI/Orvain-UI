import { titleWhenCut } from '@orvain/utils';
import { forwardRef, useCallback, useState, type HTMLAttributes, type MouseEvent, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { observeWidthStep, type OrvainTranslate, type WidthStep, enCommon, enNavigationPagination, enNavigationPager, formatPageCount } from '@orvain/utils';
import { useMessages } from '../../internal/useMessages';
import { useIsomorphicLayoutEffect } from '../../internal/useIsomorphicLayoutEffect';
import { useControllableState } from '../../internal/useControllableState';
import styles from '@orvain/styles/components/Pagination/Pagination.module.css';
import { iconArrowLeftDouble, iconArrowRightDouble, iconChevronLeft, iconChevronRight } from '@orvain/icons';
import { IconBase } from '../Icon/IconBase';
import { mirrorRtl } from './mirror';
import { buildPaginationRange, keepPaginationFocus, type PaginationRangeItem } from './range';
import { PaginationPlain } from './PaginationPlain';
import { Text } from '../Text';
import { NarrowDash } from '../NarrowDash';

/**
 * Figma "Size" — row height 36 / 32 / 28. Omit it to follow the width of the box it sits in
 * (28 below 768px, 32 up to 1440px, 36 above).
 */
export type PaginationSize = 36 | 32 | 28;

/**
 * Visual family.
 * - `default` — the grey pill track (white selected page, white Previous, black Next).
 * - `v2` — Figma "Pagination Group v2 / Type 02": dark square selected page,
 *   white skeuomorphic 48px Previous / Next with arrows, 16px gap.
 * - `tiles` — the orvain.dev website pager: grey 16px-radius track, white
 *   bordered 36px number tiles, dark selected tile, white Previous / Next
 *   tiles (raised with `fancy`).
 * - `plain` — the trackless pager of the pagination blocks: transparent 36px
 *   items (radius 10), the current page filled with ink and a white 14/600
 *   label, seven slots (five when the box it sits in is 460px or narrower).
 *   Only this look takes the options marked "plain" below.
 * - `counter` — no controls, only where you are: "3 of 6" from `page` and
 *   `pageCount`, or "1–3 of 6" from `range` (a carousel showing several at
 *   once), the numbers in the numeric text style. Only `page`, `defaultPage`,
 *   `pageCount`, `range` and `tone` apply.
 */
export type PaginationVariant = 'default' | 'v2' | 'tiles' | 'plain' | 'counter';

/** Plain look: how labelled Previous / Next are drawn — a word (`ghost`), a word on the hover tint (`soft`) or raised onto white (`raised`). */
export type PaginationNavStyle = 'ghost' | 'soft' | 'raised';

/** Which end a press on a disabled (but focusable) end was aimed at. */
export type PaginationEndKind = 'first' | 'previous' | 'next' | 'last';

/** What Previous / Next show: chevron + label (default), the label only, or the chevron only. */
export type PaginationNavContent = 'both' | 'label' | 'icon';

export interface PaginationProps extends Omit<HTMLAttributes<HTMLElement>, 'onChange'> {
  /** Controlled current page (1-indexed). */
  page?: number;
  /** Initial page for uncontrolled use. Ignored when `page` is provided. Default 1. */
  defaultPage?: number;
  /** Total number of pages (>= 1). */
  pageCount: number;
  /** How many siblings to show on either side of the current page. Default 1; 0 below 768px (compact phone range). */
  siblingCount?: number;
  /** How many pages to always render at each boundary. Default 1. */
  boundaryCount?: number;
  /** Figma "Separated" — render Previous/Next as detached pills outside the page-items pill. */
  separated?: boolean;
  /** Figma "Fancy" — apply skeuomorphic shadow to the selected page and to enabled Prev/Next. */
  fancy?: boolean;
  /** Visual family — `default` pill track or the Figma Group v2 / Type 02 look. Default `default`. */
  variant?: PaginationVariant;
  /** Figma "Size" — 36 / 32 / 28. Default: follows the width of its container. */
  size?: PaginationSize;
  /** What Previous / Next show. Default `both` (below 768px always the chevron only). */
  navContent?: PaginationNavContent;
  /** First / Last page buttons (« ») outside Previous / Next (hidden below 768px). Default `false`. */
  edgeButtons?: boolean;
  /** Keep the page window a constant width near the ends (page 1 of 26 → `1 2 3 4 5 … 26`). Default `false`. */
  fixedRange?: boolean;
  /** Stepper form: the current page, "of", and the last page instead of the page range. Default `false`. */
  ofTotal?: boolean;
  /** Text between the current and the last page in the `ofTotal` form. Default `navigation.pagination.of` ("of"). */
  ofLabel?: string;
  /** Hide the Previous button. */
  hidePrevious?: boolean;
  /** Hide the Next button. */
  hideNext?: boolean;
  /** Render nothing when there is only one page. Default `false` (both ends shown disabled). */
  hideOnSinglePage?: boolean;
  /** Visible Previous label (rendered as written — no case transform). Default `common.previous` ("Previous").
   *  A custom label is also the button's accessible name, unless `getItemAriaLabel` is set. */
  previousLabel?: string;
  /** Visible Next label (rendered as written — no case transform). Default `common.next` ("Next").
   *  A custom label is also the button's accessible name, unless `getItemAriaLabel` is set. */
  nextLabel?: string;
  /** Builds the `aria-label` for each page button. */
  getItemAriaLabel?: (kind: 'page' | 'previous' | 'next' | 'first' | 'last', page: number, selected: boolean) => string;
  /**
   * URL-based paging: return the href for a page and every page / Prev / Next
   * renders as an `<a>` link. With `onPageChange` set, plain clicks are handled
   * client-side (default prevented); modified clicks (new tab…) still follow the link.
   */
  getItemHref?: (page: number) => string;
  /** Page-change callback fired on item / Prev / Next activation. */
  onPageChange?: (page: number) => void;
  /** Disabled ends stay in the Tab order: `aria-disabled` instead of `disabled`, and a press calls `onDisabledEndPress`. Default `false`. */
  focusableEnds?: boolean;
  /** A press on an end that cannot move (with `focusableEnds`), to say "Already on the first page". */
  onDisabledEndPress?: (kind: PaginationEndKind) => void;
  /** Plain: a grey track behind the row (`true`, radius 14), or one round capsule (`'pill'`, round ends). Default `false`. */
  track?: boolean | 'pill';
  /** Plain: how labelled Previous / Next look. Default `ghost`. */
  navStyle?: PaginationNavStyle;
  /** Plain: `split` puts the numbers on their own line with Previous at the start and Next at the end under them. Default `inline`. */
  navPlacement?: 'inline' | 'split';
  /** Plain: the ink mark is a lens that glides to the new current page. Default `false`. */
  glide?: boolean;
  /** Plain: page numbers roll into place when they change (RollText). Default `false`. */
  rollDigits?: boolean;
  /** Plain: outline this page in the row (the page a field is about to go to). */
  previewPage?: number;
  /** Plain, with `ofTotal`: the current page is a field. Type a page and press Enter; the arrows step, Escape puts it back. Default `false`. */
  editable?: boolean;
  /** Plain: id of the line that describes the editable field (its error message). */
  fieldDescribedBy?: string;
  /** Plain: the editable field's text while it is being typed (`null` once it shows the page again). */
  onFieldDraftChange?: (draft: string | null) => void;
  /** Plain: a "Go to page [ ] of N →" field under the row. It checks as you type and outlines the page in the row. Default `false`. */
  goToPage?: boolean;
  /** Plain: id of the line that describes the go-to-page field. */
  goToDescribedBy?: string;
  /** Plain: the go-to-page field's text as it is typed (`''` after it goes). */
  onGoToDraftChange?: (draft: string) => void;
  /** Plain: no page numbers, only the ends (a table footer). Default `false`. */
  hidePages?: boolean;
  /** Plain: a range label before the ends: "21–40 of 248". Counter: the span in view ("1–3 of 6"; "3 of 6" when `from` equals `to`). */
  range?: { from: number; to: number; total: number };
  /** Counter: `onPhoto` sets it in the on-dark ink, for a counter over a photo. Default `default`. */
  tone?: 'default' | 'onPhoto';
  /** Plain: the range label's content, written by the caller (instead of `range`). */
  rangeLabel?: ReactNode;
  /** Plain: a rows-per-page control at the start of the row; the range label and the ends sit at the end. */
  rowsPerPage?: ReactNode;
  /** Plain: one more list item after the ends (a "Go to…" finder). Pass an `<li>`. */
  trailing?: ReactNode;
  /** Plain: what sits between Previous and Next instead of the page numbers (list items). */
  children?: ReactNode;
  /** Plain: classes for the list that holds the items. */
  listClassName?: string;
  /** Plain: a load-more form instead of pages: a bar that fills and one "Load N more" button. `page` counts the loaded pages. Default `false`. */
  loadMore?: boolean;
  /** Plain, with `loadMore`: how many records the set holds. */
  itemCount?: number;
  /** Plain, with `loadMore`: how many one press adds. */
  pageSize?: number;
  /** Plain, with `loadMore`: the button shows a spinner and keeps its width. */
  loading?: boolean;
  /** Plain, with `loadMore`: a "Back to top" button beside it once everything is loaded. */
  backToTop?: boolean;
  /** Plain, with `loadMore`: "Back to top" was pressed. */
  onBackToTop?: () => void;
}

/* stroke widths are in the icon's 24 grid: 2.4 and 1.8 draw the 1.4px and 1px lines of the 14px slot */
const ChevronLeft = <IconBase icon={iconChevronLeft} strokeWidth={2.4} className={mirrorRtl} />;
const ChevronRight = <IconBase icon={iconChevronRight} strokeWidth={2.4} className={mirrorRtl} />;
const ChevronsLeft = <IconBase icon={iconArrowLeftDouble} strokeWidth={1.8} className={mirrorRtl} />;
const ChevronsRight = <IconBase icon={iconArrowRightDouble} strokeWidth={1.8} className={mirrorRtl} />;

// One naming scheme across Pagination + PaginationGroup: "Page N" (the
// current one is flagged by aria-current), "Previous page", "Next page".
const defaultAriaLabel =
  (t: OrvainTranslate) =>
  (kind: 'page' | 'previous' | 'next' | 'first' | 'last', page: number): string => {
    if (kind === 'previous') return t('navigation.pagination.previousPage');
    if (kind === 'next') return t('navigation.pagination.nextPage');
    if (kind === 'first') return t('navigation.pagination.firstPage');
    if (kind === 'last') return t('navigation.pagination.lastPage');
    return t('navigation.pagination.page', { page });
  };

const SIZE_CLASS: Record<PaginationSize, string | undefined> = {
  36: styles.size36,
  32: styles.size32,
  28: styles.size28,
};

/** The grey pill, v2 and tiles looks. */
const PaginationClassic = forwardRef<HTMLElement, PaginationProps>(
  (
    {
      page: pageProp,
      defaultPage = 1,
      pageCount,
      siblingCount = 1,
      boundaryCount = 1,
      separated = false,
      fancy = false,
      variant = 'default',
      size,
      navContent = 'both',
      edgeButtons = false,
      ofTotal = false,
      ofLabel: ofLabelProp,
      fixedRange = false,
      hidePrevious = false,
      hideNext = false,
      hideOnSinglePage = false,
      previousLabel: previousLabelProp,
      nextLabel: nextLabelProp,
      'aria-label': ariaLabelProp,
      getItemAriaLabel,
      getItemHref,
      onPageChange,
      focusableEnds = false,
      onDisabledEndPress,
      className,
      // plain-only options, unused by these looks
      track: _track,
      navStyle: _navStyle,
      navPlacement: _navPlacement,
      glide: _glide,
      rollDigits: _rollDigits,
      previewPage: _previewPage,
      editable: _editable,
      fieldDescribedBy: _fieldDescribedBy,
      onFieldDraftChange: _onFieldDraftChange,
      goToPage: _goToPage,
      goToDescribedBy: _goToDescribedBy,
      onGoToDraftChange: _onGoToDraftChange,
      hidePages: _hidePages,
      range: _range,
      rangeLabel: _rangeLabel,
      rowsPerPage: _rowsPerPage,
      trailing: _trailing,
      children: _children,
      listClassName: _listClassName,
      loadMore: _loadMore,
      itemCount: _itemCount,
      pageSize: _pageSize,
      loading: _loading,
      backToTop: _backToTop,
      onBackToTop: _onBackToTop,
      tone: _tone,
      ...rest
    },
    ref,
  ) => {
    const t = useMessages(enCommon, enNavigationPagination);
    const ofLabel = ofLabelProp ?? t('navigation.pagination.of');
    const previousLabel = previousLabelProp ?? t('common.previous');
    const nextLabel = nextLabelProp ?? t('common.next');
    const ariaLabel = ariaLabelProp ?? t('navigation.pagination.label');
    // Narrow (< 768px of the container the pager sits in, not the window): compact
    // range with no siblings (1 … 5 … 10), so the row fits 320px. The same width
    // picks the 28 / 32 / 36 tier (`data-narrow` / `data-wide` drive the CSS).
    const [step, setStep] = useState<WidthStep>('mid');
    const [nav, setNav] = useState<HTMLElement | null>(null);
    const setRefs = useCallback(
      (node: HTMLElement | null) => {
        setNav(node);
        if (typeof ref === 'function') ref(node);
        else if (ref) ref.current = node;
      },
      [ref],
    );
    useIsomorphicLayoutEffect(() => {
      const host = nav?.parentElement;
      return host ? observeWidthStep(host, setStep) : undefined;
    }, [nav]);
    const compact = step === 'narrow';

    const [page, setPage] = useControllableState({
      value: pageProp,
      defaultValue: defaultPage,
      onChange: onPageChange,
      name: 'Pagination page',
    });
    const total = Math.max(1, pageCount);
    const current = Math.min(Math.max(1, page), total);
    const siblings = compact ? 0 : Math.max(0, siblingCount);
    const items: (PaginationRangeItem | 'of')[] = ofTotal
      ? [current, 'of', total]
      : buildPaginationRange(current, total, siblings, Math.max(0, boundaryCount), fixedRange);
    const isFirst = current <= 1;
    const isLast = current >= total;

    if (hideOnSinglePage && total <= 1) return null;

    const goTo = (target: number) => (event: MouseEvent<HTMLElement>) => {
      if (getItemHref) {
        // Links: let modified clicks (new tab / window) follow the href.
        if (!onPageChange || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
          return;
        }
      }
      event.preventDefault();
      if (target === current) return;
      if (target < 1 || target > total) return;
      setPage(target);
      // Prev / Next turns disabled at the ends — hand focus to the current page.
      const trigger = event.currentTarget;
      requestAnimationFrame(() => keepPaginationFocus(trigger, trigger.closest('nav')));
    };

    /** A page / Prev / Next control — `<button>`, or `<a>` when `getItemHref` is set. */
    const control = (
      target: number,
      className: string,
      disabled: boolean,
      label: string,
      children: ReactNode,
      selected = false,
      end?: PaginationEndKind,
    ): ReactNode => {
      // focusableEnds: a dead end keeps its place in the Tab order and says so when pressed
      const soft = Boolean(end && focusableEnds && disabled);
      const common = {
        className,
        'aria-label': label,
        'aria-current': selected ? ('page' as const) : undefined,
        onClick: soft
          ? (event: MouseEvent<HTMLElement>) => {
              event.preventDefault();
              onDisabledEndPress?.(end!);
            }
          : goTo(target),
      };
      if (soft) {
        return getItemHref ? (
          <a {...common} aria-disabled="true">
            {children}
          </a>
        ) : (
          <button type="button" {...common} aria-disabled="true">
            {children}
          </button>
        );
      }
      if (getItemHref) {
        // <a> has no `disabled`: no href (not focusable, not followable) + aria-disabled.
        return (
          <a {...common} href={disabled ? undefined : getItemHref(target)} aria-disabled={disabled || undefined}>
            {children}
          </a>
        );
      }
      return (
        <button type="button" {...common} disabled={disabled}>
          {children}
        </button>
      );
    };

    const rootClass = clsx(
      styles.root,
      separated && styles.separated,
      fancy && styles.fancy,
      variant === 'v2' && styles.v2,
      variant === 'tiles' && styles.tiles,
      navContent === 'label' && styles.navLabelOnly,
      navContent === 'icon' && styles.navIconOnly,
      size !== undefined && SIZE_CLASS[size],
      className,
    );

    const labelFor = getItemAriaLabel ?? defaultAriaLabel(t);

    const edge = (kind: 'first' | 'last') => {
      const disabled = kind === 'first' ? isFirst : isLast;
      const target = kind === 'first' ? 1 : total;
      return control(
        target,
        clsx(styles.nav, styles.navEdge, disabled && styles.navDisabled),
        disabled,
        labelFor(kind, target, false),
        <span className={styles.chevron} aria-hidden="true">{kind === 'first' ? ChevronsLeft : ChevronsRight}</span>,
        false,
        kind,
      );
    };

    // Prev / Next are named by their visible label (WCAG 2.5.3 label in name). The
    // default "Previous" / "Next" keep the fuller "Previous page" / "Next page".
    const navName = (kind: 'previous' | 'next', target: number, visible: string) =>
      getItemAriaLabel || visible === (kind === 'previous' ? t('common.previous') : t('common.next'))
        ? labelFor(kind, target, false)
        : visible;

    // Chevron + label are always rendered; CSS decides what shows
    // (Separated / v2 → both; < 768px → chevron only, label visually hidden).
    const prevButton =
      !hidePrevious &&
      control(
        current - 1,
        clsx(styles.nav, styles.navPrev, isFirst && styles.navDisabled),
        isFirst,
        navName('previous', current - 1, previousLabel),
        <>
          <span className={styles.chevron} aria-hidden="true">
            {ChevronLeft}
          </span>
          <span className={styles.navLabel} onPointerEnter={titleWhenCut}>{previousLabel}</span>
        </>,
        false,
        'previous',
      );

    const nextButton =
      !hideNext &&
      control(
        current + 1,
        clsx(styles.nav, styles.navNext, isLast && styles.navDisabled),
        isLast,
        navName('next', current + 1, nextLabel),
        <>
          <span className={styles.navLabel} onPointerEnter={titleWhenCut}>{nextLabel}</span>
          <span className={styles.chevron} aria-hidden="true">
            {ChevronRight}
          </span>
        </>,
        false,
        'next',
      );

    const list = (
      <ul className={styles.list} role="list">
        {items.map((it, idx) =>
          it === 'of' ? (
            <li key="of" aria-hidden="true">
              <span className={styles.ofText}>{ofLabel}</span>
            </li>
          ) : typeof it === 'number' ? (
            <li key={`page-${it}-${idx}`}>
              {control(
                it,
                clsx(styles.item, it === current && styles.itemSelected),
                false,
                labelFor('page', it, it === current),
                it,
                it === current,
              )}
            </li>
          ) : (
            <li key={`${it}-${idx}`} aria-hidden="true">
              <span className={styles.ellipsis}>…</span>
            </li>
          ),
        )}
      </ul>
    );

    return (
      <nav
        ref={setRefs}
        aria-label={ariaLabel}
        className={rootClass}
        data-narrow={compact || undefined}
        data-wide={step === 'wide' || undefined}
        {...rest}
      >
        {edgeButtons && edge('first')}
        {prevButton}
        {separated ? <div className={styles.inner}>{list}</div> : list}
        {nextButton}
        {edgeButtons && edge('last')}
      </nav>
    );
  },
);

PaginationClassic.displayName = 'PaginationClassic';

/** The counter look: "3 of 6" or "1–3 of 6", no controls. */
const PaginationCounter = forwardRef<HTMLElement, PaginationProps>(
  ({ page, defaultPage = 1, pageCount, range, tone = 'default', className, style, id, 'aria-hidden': ariaHidden, 'aria-label': ariaLabel }, ref) => {
    const t = useMessages(enNavigationPager);
    const from = range?.from ?? page ?? defaultPage;
    const to = range ? range.to : from;
    const total = range?.total ?? pageCount;
    const onPhoto = tone === 'onPhoto';
    return (
      <Text
        ref={ref}
        as="span"
        size={14}
        weight="semiBold"
        tone={onPhoto ? 'onDark' : 'mutedOnFill'}
        leading="none"
        numeric
        className={clsx(styles.counter, className)}
        style={style}
        id={id}
        aria-hidden={ariaHidden}
        aria-label={ariaLabel}
        data-tone={tone}
      >
        <Text as="b" size="inherit" weight="bold" tone={onPhoto ? 'inherit' : 'primary'} leading="inherit">
          {formatPageCount(from)}
          {to > from ? (
            <>
              <NarrowDash />
              {formatPageCount(to)}
            </>
          ) : null}
        </Text>{' '}
        {t('navigation.pager.of', { total: formatPageCount(total) })}
      </Text>
    );
  },
);

PaginationCounter.displayName = 'PaginationCounter';

export const Pagination = forwardRef<HTMLElement, PaginationProps>((props, ref) => {
  if (props.variant === 'counter') return <PaginationCounter ref={ref} {...props} />;
  if (props.variant !== 'plain') return <PaginationClassic ref={ref} {...props} />;
  // the options only the other looks read stay here
  const {
    siblingCount: _siblingCount,
    boundaryCount: _boundaryCount,
    separated: _separated,
    fancy: _fancy,
    variant: _variant,
    fixedRange: _fixedRange,
    getItemHref: _getItemHref,
    tone: _tone,
    ...plain
  } = props;
  return <PaginationPlain ref={ref} {...plain} />;
});

Pagination.displayName = 'Pagination';
