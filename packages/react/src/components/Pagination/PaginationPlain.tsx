import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
} from 'react';
import { clsx } from 'clsx';
import {
  checkPageInput,
  digitsOnly,
  enCommon,
  enNavigationPager,
  enNavigationPagerMore,
  enNavigationPagination,
  fieldDigits,
  formatPageCount,
  loadStep,
  observePagerNarrow,
  pagerKeyTarget,
  pagerWindow5,
  pagerWindow7,
} from '@orvain/utils';
import {
  iconArrowLeftDouble,
  iconArrowRight,
  iconArrowRightDouble,
  iconArrowUp,
  iconCheck,
  iconChevronLeft,
  iconChevronRight,
  type IconDefinition,
} from '@orvain/icons';
import { IconBase } from '../Icon/IconBase';
import { BareInput } from '../BareInput';
import { FlatButton } from '../FlatButton';
import { RollText } from '../RollText';
import { ProgressBar } from '../ProgressBar';
import { NarrowDash } from '../NarrowDash';
import { useMessages } from '../../internal/useMessages';
import { useIsomorphicLayoutEffect } from '../../internal/useIsomorphicLayoutEffect';
import { useControllableState } from '../../internal/useControllableState';
import styles from '@orvain/styles/components/Pagination/Pagination.module.css';
import type { PaginationProps } from './Pagination';
const GO_DONE_MS = 900;

type EndKind = 'first' | 'previous' | 'next' | 'last';
const DATA_K: Record<EndKind, string> = {
  first: 'first',
  previous: 'prev',
  next: 'next',
  last: 'last',
};
const ARROWS: Record<EndKind, IconDefinition> = {
  first: iconArrowLeftDouble,
  previous: iconChevronLeft,
  next: iconChevronRight,
  last: iconArrowRightDouble,
};

/** Restarts a one-shot class (the field's shake). */
function replay(el: HTMLElement | null, className: string | undefined) {
  if (!el || !className) return;
  el.classList.remove(className);
  void el.offsetWidth;
  el.classList.add(className);
}

/** The plain look's props: everything but the options that only the other looks read. */
export type PaginationPlainProps = Omit<
  PaginationProps,
  'siblingCount' | 'boundaryCount' | 'separated' | 'variant' | 'fixedRange' | 'getItemHref' | 'tone'
>;

/** `variant="plain"`: the trackless pager of the pagination blocks. Internal; reached through `Pagination`. */

export const PaginationPlain = forwardRef<HTMLElement, PaginationPlainProps>(function PaginationPlain(
  {
    page: pageProp,
    defaultPage = 1,
    pageCount,
    size,
    navContent = 'both',
    edgeButtons = false,
    ofTotal = false,
    ofLabel,
    hidePrevious = false,
    hideNext = false,
    hideOnSinglePage = false,
    previousLabel: previousLabelProp,
    nextLabel: nextLabelProp,
    'aria-label': ariaLabelProp,
    getItemAriaLabel,
    onPageChange,
    track = false,
    navStyle = 'ghost',
    navPlacement = 'inline',
    focusableEnds = false,
    onDisabledEndPress,
    glide = false,
    rollDigits = false,
    previewPage,
    editable = false,
    fieldDescribedBy,
    onFieldDraftChange,
    goToPage = false,
    goToDescribedBy,
    onGoToDraftChange,
    hidePages = false,
    range,
    rangeLabel,
    rowsPerPage,
    trailing,
    listClassName,
    loadMore = false,
    itemCount = 0,
    pageSize = 1,
    loading = false,
    backToTop = false,
    onBackToTop,
    children,
    className,
    ...rest
  },
  ref,
) {
  const t = useMessages(enCommon, enNavigationPagination, enNavigationPager, enNavigationPagerMore);
  const ariaLabel = ariaLabelProp ?? t('navigation.pagination.label');
  const previousLabel = previousLabelProp ?? t('common.previous');
  const nextLabel = nextLabelProp ?? t('common.next');
  const small = size === 32 || size === 28;

  const [nav, setNav] = useState<HTMLElement | null>(null);
  const setRefs = useCallback(
    (node: HTMLElement | null) => {
      setNav(node);
      if (typeof ref === 'function') ref(node);
      else if (ref) ref.current = node;
    },
    [ref],
  );
  // Seven slots, or five when the box the pager sits in is narrow (its own width, not the window).
  const [narrow, setNarrow] = useState(false);
  useIsomorphicLayoutEffect(() => {
    const host = nav?.parentElement;
    return host ? observePagerNarrow(host, setNarrow) : undefined;
  }, [nav]);

  const [page, setPage] = useControllableState({
    value: pageProp,
    defaultValue: defaultPage,
    onChange: onPageChange,
    name: 'Pagination page',
  });
  const total = Math.max(1, pageCount);
  const current = Math.min(Math.max(1, page), total);
  const isFirst = current <= 1;
  const isLast = current >= total;
  const list = useRef<HTMLUListElement>(null);

  const go = (target: number) => {
    const next = Math.min(Math.max(1, target), total);
    if (next !== current) setPage(next);
  };

  /* ── glide: the lens sits under the current page; a resize or the first draw places it without gliding ── */
  const place = useCallback((snap: boolean) => {
    const ul = list.current;
    const lens = ul?.querySelector<HTMLElement>('[data-lens]');
    const now = [...(ul?.querySelectorAll<HTMLElement>('[aria-current="page"]') ?? [])].find(
      (e) => e.offsetParent !== null,
    );
    if (!lens || !now) return;
    if (snap) lens.classList.add(styles.plainLensSnap!);
    lens.style.width = `${now.offsetWidth}px`;
    lens.style.transform = `translate(${now.offsetLeft}px, ${now.offsetTop - 4}px)`;
    if (snap)
      requestAnimationFrame(() =>
        requestAnimationFrame(() => lens.classList.remove(styles.plainLensSnap!)),
      );
  }, []);
  const firstPlace = useRef(true);
  useIsomorphicLayoutEffect(() => {
    if (!glide) return;
    place(firstPlace.current);
    firstPlace.current = false;
  });
  useEffect(() => {
    const ul = list.current;
    if (!glide || !ul || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(() => place(true));
    ro.observe(ul);
    return () => ro.disconnect();
  }, [glide, place]);

  /* ── the editable of-N field ── */
  const [draft, setDraftState] = useState<string | null>(null);
  const setDraft = (next: string | null) => {
    setDraftState(next);
    onFieldDraftChange?.(next);
  };
  const fieldBox = useRef<HTMLLabelElement>(null);
  const fieldInput = useRef<HTMLInputElement>(null);
  const fieldId = useId();
  const fieldText = draft ?? formatPageCount(current);
  const fieldBad = checkPageInput(draft ?? '', total, current).kind === 'range';
  const selectSoon = () => requestAnimationFrame(() => fieldInput.current?.select());
  const onFieldChange = (e: ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    const clean = digitsOnly(raw);
    if (raw.replace(/,/g, '') !== clean) replay(fieldBox.current, styles.plainShake);
    setDraft(clean);
  };
  const onFieldKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const c = checkPageInput(draft ?? '', total, current);
      if (c.kind === 'range' || c.kind === 'empty') {
        replay(fieldBox.current, styles.plainShake);
        return;
      }
      go(c.page);
      setDraft(null);
      selectSoon();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setDraft(null);
      selectSoon();
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      go(current + (e.key === 'ArrowUp' ? 1 : -1));
      setDraft(null);
      selectSoon();
    }
  };

  /* ── the go-to-page field ── */
  const [goValue, setGoValueState] = useState('');
  const setGoValue = (next: string) => {
    setGoValueState(next);
    onGoToDraftChange?.(next);
  };
  const [goDone, setGoDone] = useState(false);
  const goBox = useRef<HTMLSpanElement>(null);
  const goInputId = useId();
  const goTimer = useRef(0);
  useEffect(() => () => window.clearTimeout(goTimer.current), []);
  const goCheck = checkPageInput(goValue, total, current);
  const goReady = goCheck.kind === 'ok';
  const goBad = goCheck.kind === 'range';
  const submitGo = () => {
    if (goCheck.kind !== 'ok') {
      if (goBad) replay(goBox.current, styles.plainShake);
      return;
    }
    go(goCheck.page);
    setGoValue('');
    setGoDone(true);
    window.clearTimeout(goTimer.current);
    goTimer.current = window.setTimeout(() => setGoDone(false), GO_DONE_MS);
  };

  /* ── load more: the button keeps its width while it works ── */
  const loadBtn = useRef<HTMLButtonElement>(null);
  const [lock, setLock] = useState<number | undefined>();
  useEffect(() => {
    if (!loading && lock !== undefined) setLock(undefined);
  }, [loading, lock]);

  if (hideOnSinglePage && total <= 1) return null;

  const labelFor = (kind: 'page' | EndKind, target: number, selected: boolean): string => {
    if (getItemAriaLabel) return getItemAriaLabel(kind, target, selected);
    if (kind === 'page') return t('navigation.pagination.page', { page: formatPageCount(target) });
    return t(
      kind === 'first'
        ? 'navigation.pagination.firstPage'
        : kind === 'previous'
          ? 'navigation.pagination.previousPage'
          : kind === 'next'
            ? 'navigation.pagination.nextPage'
            : 'navigation.pagination.lastPage',
    );
  };

  const end = (kind: EndKind) => {
    const disabled = kind === 'first' || kind === 'previous' ? isFirst : isLast;
    const target =
      kind === 'first'
        ? 1
        : kind === 'last'
          ? total
          : kind === 'previous'
            ? current - 1
            : current + 1;
    const edge = kind === 'first' || kind === 'last';
    const content = edge || navContent === 'icon' ? 'icon' : navContent;
    const visible = kind === 'previous' ? previousLabel : nextLabel;
    // a labelled end is named by its words when they are not the default "Previous" / "Next"
    const name =
      content === 'icon' ||
      getItemAriaLabel ||
      visible === (kind === 'previous' ? t('common.previous') : t('common.next'))
        ? labelFor(kind, target, false)
        : visible;
    const icon = <IconBase icon={ARROWS[kind]} className={styles.plainIcon} />;
    return (
      <li
        className={
          kind === 'previous' ? styles.plainPrev : kind === 'next' ? styles.plainNext : undefined
        }
      >
        <button
          type="button"
          className={clsx(
            styles.plainItem,
            styles.plainEnd,
            content !== 'icon' && styles.plainWord,
            content !== 'icon' && navStyle === 'soft' && styles.plainSoft,
            content !== 'icon' && navStyle === 'raised' && styles.plainRaised,
          )}
          data-k={DATA_K[kind]}
          aria-label={name}
          aria-disabled={focusableEnds && disabled ? true : undefined}
          disabled={!focusableEnds && disabled}
          onClick={() => {
            if (disabled) {
              onDisabledEndPress?.(kind);
              return;
            }
            go(target);
          }}
        >
          {content === 'icon' ? icon : null}
          {content === 'both' && kind === 'previous' ? icon : null}
          {content !== 'icon' ? visible : null}
          {content === 'both' && kind === 'next' ? icon : null}
        </button>
      </li>
    );
  };

  const digits = (n: number) =>
    rollDigits ? <RollText value={formatPageCount(n)} /> : formatPageCount(n);

  // the page the go-to-page field is about to open is outlined in the row
  const peek = previewPage ?? (goToPage && goCheck.kind === 'ok' ? goCheck.page : undefined);
  const pages = () => {
    const slots = narrow ? pagerWindow5(current, total) : pagerWindow7(current, total);
    return slots.map((slot, i) =>
      slot === 'gap' ? (
        <li key={i} aria-hidden="true">
          <span className={clsx(styles.plainGap, small && styles.plainGapSmall)}>
            <i />
            <i />
            <i />
          </span>
        </li>
      ) : (
        <li key={i}>
          <button
            type="button"
            className={clsx(
              styles.plainItem,
              small && styles.plainSmall,
              peek === slot && styles.plainPeek,
            )}
            data-k={`p${slot}`}
            aria-label={labelFor('page', slot, slot === current)}
            aria-current={slot === current ? 'page' : undefined}
            onClick={() => go(slot)}
          >
            {digits(slot)}
          </button>
        </li>
      ),
    );
  };

  const ofText = ofLabel
    ? `${ofLabel} ${formatPageCount(total)}`
    : t('navigation.pager.of', { total: formatPageCount(total) });
  const stepper = (
    <>
      <li>
        {editable ? (
          <label
            ref={fieldBox}
            htmlFor={fieldId}
            className={clsx(styles.plainFld, styles.plainPf, fieldBad && styles.plainFldErr)}
            style={{ ['--d' as string]: fieldDigits(fieldText) }}
          >
            <BareInput
              ref={fieldInput}
              id={fieldId}
              size={32}
              textAlign="center"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              aria-label={t('navigation.pagerMore.fieldLabel', { total: formatPageCount(total) })}
              aria-describedby={fieldDescribedBy}
              aria-invalid={fieldBad || undefined}
              value={fieldText}
              onChange={onFieldChange}
              onKeyDown={onFieldKey}
              onFocus={(e) => e.currentTarget.select()}
              onBlur={() => setDraft(null)}
            />
          </label>
        ) : (
          <span className={clsx(styles.plainItem, styles.plainNow)} aria-current="page">
            {digits(current)}
          </span>
        )}
      </li>
      <li aria-hidden="true">
        <span className={styles.plainOf}>{ofText}</span>
      </li>
    </>
  );

  const rangeNode =
    range || rangeLabel ? (
      <p className={styles.plainRange} aria-live="polite">
        {rangeLabel ?? (
          <>
            {formatPageCount(range!.from)}
            <NarrowDash />
            {formatPageCount(range!.to)}{' '}
            {t('navigation.pager.of', { total: formatPageCount(range!.total) })}
          </>
        )}
      </p>
    ) : null;

  if (loadMore) {
    const shown = Math.min(current * Math.max(1, pageSize), itemCount);
    const left = loadStep(shown, itemCount, Math.max(1, pageSize));
    return (
      <nav
        ref={setRefs}
        aria-label={ariaLabel}
        className={clsx(styles.plain, styles.plainLoadMore, className)}
        {...rest}
      >
        <ProgressBar className={styles.plainBar} value={shown} max={Math.max(1, itemCount)} intent="neutral" size="xs" aria-hidden="true" />
        <div className={styles.plainBtns}>
          <FlatButton
            ref={loadBtn}
            variant="primary"
            intent="neutral"
            size="xsm"
            pill
            leftIcon={false}
            rightIcon={false}
            className={left === 0 ? styles.plainDead : undefined}
            style={lock ? { width: lock } : undefined}
            loading={loading}
            aria-disabled={left === 0 || undefined}
            onClick={() => {
              if (loading || left === 0) return;
              setLock(loadBtn.current?.offsetWidth);
              setPage(current + 1);
            }}
            label={
              left > 0
                ? t('navigation.pagerMore.loadMore', { count: left })
                : t('navigation.pagerMore.allLoaded', { total: formatPageCount(itemCount) })
            }
          />
          {left === 0 && backToTop ? (
            <FlatButton
              variant="soft"
              intent="neutral"
              size="xsm"
              pill
              rightIcon={false}
              swapLeftIcon={<IconBase icon={iconArrowUp} />}
              onClick={onBackToTop}
              label={t('navigation.pagerMore.backToTop')}
            />
          ) : null}
        </div>
      </nav>
    );
  }

  const row = (
    // APG: arrows, Home and End on the page buttons bubble to the list
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <ul
      ref={list}
      className={clsx(
        styles.plainList,
        track === 'pill' ? styles.plainPill : track && styles.plainTrack,
        glide && styles.plainGlide,
        hidePages && styles.plainNoWrap,
        listClassName,
      )}
      onKeyDown={(e) => {
        const target = pagerKeyTarget(e.key, current, total);
        if (target === undefined) return;
        if (!(e.target as HTMLElement).closest('[data-k^="p"]')) return;
        e.preventDefault();
        go(target);
        requestAnimationFrame(() => {
          const now = [
            ...(list.current?.querySelectorAll<HTMLElement>('[aria-current="page"]') ?? []),
          ];
          (now.find((el) => el.offsetParent !== null) ?? now[0])?.focus({ preventScroll: true });
        });
      }}
    >
      {glide ? <li className={styles.plainLens} data-lens="" aria-hidden="true" /> : null}
      {edgeButtons && !narrow ? end('first') : null}
      {!hidePrevious ? end('previous') : null}
      {children ?? (hidePages ? null : ofTotal ? stepper : pages())}
      {navPlacement === 'split' ? <li className={styles.plainBrk} aria-hidden="true" /> : null}
      {!hideNext ? end('next') : null}
      {edgeButtons && !narrow ? end('last') : null}
      {trailing}
    </ul>
  );

  const goField = goToPage ? (
    <div className={styles.plainGoTo}>
      <label className={styles.plainLabel} htmlFor={goInputId}>
        {t('navigation.pager.goToPage')}
      </label>
      <span
        ref={goBox}
        className={clsx(styles.plainFld, styles.plainJf, goBad && styles.plainFldErr)}
        style={{ ['--d' as string]: fieldDigits(goValue, formatPageCount(total).length) }}
      >
        <BareInput
          size={36}
          textAlign="end"
          className={styles.plainJumpInput}
          id={goInputId}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          placeholder={formatPageCount(current)}
          aria-describedby={goToDescribedBy}
          aria-invalid={goBad || undefined}
          value={goValue}
          onChange={(e) => setGoValue(digitsOnly(e.target.value))}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              submitGo();
            } else if (e.key === 'Escape' && goValue) {
              e.preventDefault();
              setGoValue('');
            }
          }}
        />
        <span className={styles.plainOf}>
          {t('navigation.pager.of', { total: formatPageCount(total) })}
        </span>
        <button
          type="button"
          className={styles.plainGseg}
          aria-disabled={!goReady || undefined}
          aria-label={
            goCheck.kind === 'ok'
              ? t('navigation.pager.goThere', { page: goCheck.page })
              : t('navigation.pager.go')
          }
          onClick={submitGo}
        >
          <IconBase icon={goDone ? iconCheck : iconArrowRight} className={styles.plainIcon} />
        </button>
      </span>
    </div>
  ) : null;

  const withRows = rowsPerPage !== undefined && rowsPerPage !== null;
  const side = !withRows && rangeNode !== null;
  return (
    <nav
      ref={setRefs}
      aria-label={ariaLabel}
      className={clsx(
        styles.plain,
        navPlacement === 'split' && styles.plainSplit,
        goToPage && styles.plainStack,
        withRows && styles.plainFooter,
        side && styles.plainSide,
        className,
      )}
      data-narrow={narrow || undefined}
      {...rest}
    >
      {withRows ? rowsPerPage : null}
      {/* the range label and the ends: grouped at the end of a footer row, otherwise laid out in the nav itself */}
      <div className={withRows ? styles.plainSide : styles.plainContents}>
        {rangeNode}
        {row}
      </div>
      {goField}
    </nav>
  );
});
