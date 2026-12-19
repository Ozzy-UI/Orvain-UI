import {
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  useState,
  type AnchorHTMLAttributes,
  type ElementType,
  type HTMLAttributes,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { clsx } from 'clsx';
import { type IconSource } from '@orvain/icons';
import {
  attachFitFold,
  bcGlideScale,
  enNavigationBreadcrumbs,
  reducedMotionNow,
  type BcFitFoldApi,
} from '@orvain/utils';
import { BreadcrumbItem, type BreadcrumbItemProps } from '../BreadcrumbItem';
import { BreadcrumbSeparator, type BreadcrumbSeparatorType } from '../BreadcrumbSeparator';
import { BreadcrumbCollapseButton } from './BreadcrumbCollapseButton';
import { useMessages } from '../../internal/useMessages';
import { useIsomorphicLayoutEffect } from '../../internal/useIsomorphicLayoutEffect';
import { BreadcrumbsChevron } from './BreadcrumbsChevron';
import { CrumbMenu, type CrumbMenuProps, type CrumbMenuRow, type CrumbMenuTrigger } from './CrumbMenu';
import { inertProps } from '../../internal/inert';
import styles from '@orvain/styles/components/Breadcrumbs/Breadcrumbs.module.css';

/** One entry of a crumb's menu (a sibling page): a {@link CrumbMenuRow}. Give it an `href` to
 *  navigate, an `onSelect` to run code, or both. */
export type BreadcrumbMenuItem = CrumbMenuRow;

/** Attributes for a crumb or label element (handlers, a data attribute, aria-describedby…). */
export type BreadcrumbElementProps = HTMLAttributes<HTMLElement> &
  Record<`data-${string}`, string | undefined>;

/** One breadcrumb segment. Rendered as a {@link BreadcrumbItem}. */
export interface BreadcrumbCrumb {
  /** Stable key (defaults to the position). */
  id?: string;
  /** Visible label. */
  label?: string;
  /** Render the leading glyph: a 16px glyph, on when `iconName` is given, else off (pass
   *  `true` for the house). */
  icon?: boolean;
  /** Leading glyph name (defaults to the house). In the trail looks, giving one draws it, and
   *  on the first crumb it shows alone while the trail is narrow (phones). */
  iconName?: IconSource;
  /** The accessible name of an icon-only crumb (defaults to `label`). */
  iconLabel?: string;
  /** What leads the crumb in the trail look: an avatar, a file icon, a symbol… */
  lead?: ReactNode;
  /** The home crumb: keeps its lead and hides its label while the trail is narrow (trail look). */
  compact?: boolean;
  /** Destination — renders the crumb as an `<a>` instead of a `<button>`. Breadcrumbs
   *  are navigation, so prefer an `href` on every crumb. The current (last) crumb
   *  without `href` renders as plain text carrying `aria-current="page"`. */
  href?: string;
  /** Props for `linkAs` (a router link's `to`…), trail looks. */
  linkProps?: Record<string, unknown>;
  /** Sibling pages offered by ANY crumb (trail look): the chevron after the crumb is its
   *  own menu button; the rows are DropdownMenuItem links. */
  menu?: BreadcrumbMenuItem[];
  /** The menu card's heading, search field and width for `menu` (see {@link CrumbMenuProps}). */
  menuProps?: Pick<CrumbMenuProps, 'heading' | 'search' | 'searchLabel' | 'emptyLabel' | 'width'>;
  /** The chevron button's accessible name. Default "{label} menu". */
  menuLabel?: string;
  /** The chevron button's glyph (default the down arrow). Only the down arrow flips while the menu is open. */
  menuIcon?: IconSource;
  /** Replaces the separator drawn before this crumb (trail look). */
  separator?: ReactNode;
  /** Drawn in the crumb's list item, after the separator and before the crumb (trail look). */
  before?: ReactNode;
  /** Drawn in the crumb's list item after the crumb (and its menu) (trail look). */
  after?: ReactNode;
  /** Extra class on the crumb element. */
  className?: string;
  /** Extra class on the crumb's list item. */
  itemClassName?: string;
  /** Draw the crumb yourself (trail looks), e.g. a crumb that is itself a menu button.
   *  The list item, separator, `before` and `after` stay Breadcrumbs'. */
  render?: () => ReactNode;
  /** Attributes for the crumb element (trail look). */
  crumbProps?: BreadcrumbElementProps;
  /** Explicit accessible name override. */
  'aria-label'?: string;
}

/** What `renderCollapsed` gets. */
export interface BreadcrumbCollapsedInfo {
  /** The crumbs behind "…", in trail order. */
  hidden: readonly BreadcrumbCrumb[];
  /** Their positions in `items`. */
  indices: readonly number[];
  /** Reveal every crumb in place (moves focus to the first revealed crumb). */
  expand: () => void;
  /** True for the copy `fit` measures (never seen or reached): draw it without behaviour. */
  measuring: boolean;
}

/** What `linkAs` receives: the link's attributes (`href`, class, handlers, ref, children)
 *  plus the crumb's `linkProps`. */
export type BreadcrumbLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  ref?: Ref<HTMLAnchorElement>;
  children?: ReactNode;
};

export type BreadcrumbsAppearance = 'trail' | 'glide';
export type BreadcrumbsCollapse = 'expand' | 'menu';

export interface BreadcrumbsProps
  extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  /** The breadcrumb trail, root → current. The last crumb is the current page. */
  items: BreadcrumbCrumb[];
  /** `trail` (default): 32px crumbs, 14/600 current page, drawn 16px marks, hover only tints.
   *  `glide`: the trail in a grey capsule; the current page rests on a white thumb and a
   *  soft highlight glides under the crumb you point at or tab to. */
  appearance?: BreadcrumbsAppearance;
  /** Which {@link BreadcrumbSeparator} glyph sits between crumbs. */
  separator?: BreadcrumbSeparatorType;
  /** Collapse the trail behind a `…` when it has more than this many crumbs . */
  maxItems?: number;
  /** Container width (px) below which the trail collapses automatically, as if
   *  `maxItems` were 3, and compact crumbs drop their label. The width is the trail's own
   *  box (a ResizeObserver), not the viewport. Default
   *  `480`; `0` disables. */
  collapseBelow?: number;
  /** How many leading crumbs to keep visible when collapsed. */
  itemsBeforeCollapse?: number;
  /** How many trailing crumbs to keep visible when collapsed. */
  itemsAfterCollapse?: number;
  /** What `…` does: `expand` reveals the hidden crumbs in place; `menu` (trail looks) opens
   *  a menu of them and shows how many it holds. Default `expand`. */
  collapse?: BreadcrumbsCollapse;
  /** Trail looks: keep the trail on one line and fold as many crumbs as it takes to fit
   *  the container, oldest first (the root and the current page stay; the current page
   *  truncates last). Re-measured whenever the room or the trail changes. */
  fit?: boolean;
  /** Trail looks: wrap by crumb when the trail does not fit (default `true`); `false` holds
   *  it to one line with the current page shrinking. `fit` implies `false`. */
  wrap?: boolean;
  /** Accessible name for the `…` button. Default `navigation.breadcrumbs.expand`
   *  ("Show all breadcrumbs") for `expand`, "{n} more breadcrumbs" for `menu`. */
  expandLabel?: string | ((hidden: number) => string);
  /** Controlled: the hidden crumbs are shown in place (after `…` was pressed). */
  expanded?: boolean;
  /** `…` revealed the hidden crumbs (`true`). Pair with `expanded` to fold them again. */
  onExpandedChange?: (expanded: boolean) => void;
  /** Draw `…` yourself (trail looks), e.g. your own menu over the hidden crumbs. */
  renderCollapsed?: (info: BreadcrumbCollapsedInfo) => ReactNode;
  /** A crumb was activated. Call `event.preventDefault()` to handle the navigation
   *  yourself (a router). In the glide look it runs once the thumb has slid to the crumb. */
  onNavigate?: (crumb: BreadcrumbCrumb, index: number, event: ReactMouseEvent<HTMLElement>) => void;
  /** Trail looks: draw crumb links with this component (a router `Link`) instead of `<a>`;
   *  it gets {@link BreadcrumbLinkProps} and each crumb's `linkProps`. */
  linkAs?: ElementType;
  /** A cut label shows its full name in a delayed tooltip (trail looks). Default `true`. */
  truncationTooltip?: boolean;
  /** A last list item after the current page (trail looks): a control that belongs to
   *  the trail, such as "Show the whole path". */
  end?: ReactNode;
}

type Slot =
  | { kind: 'crumb'; crumb: BreadcrumbCrumb; index: number }
  | { kind: 'ellipsis' };

/** `maxItems` applied below `collapseBelow`. */
const NARROW_MAX_ITEMS = 3;

/** Default `collapseBelow`: the container width (px) under which the trail collapses. */
const NARROW_BELOW = 480;

/** `--orvain-motion-duration-base` (220ms): the fallback where the token cannot be read. */
const BASE_MS = 220;

/** How long the glide thumb takes to reach a picked crumb before it opens: the base motion duration token. */
function glideMs(): number {
  if (typeof document === 'undefined') return BASE_MS;
  const raw = getComputedStyle(document.documentElement).getPropertyValue('--orvain-motion-duration-base').trim();
  const n = parseFloat(raw);
  if (!Number.isFinite(n)) return BASE_MS;
  return raw.endsWith('ms') ? n : n * 1000;
}

const raf2 = (fn: () => void) => requestAnimationFrame(() => requestAnimationFrame(fn));

function setRef<T>(ref: Ref<T> | undefined, value: T | null) {
  if (typeof ref === 'function') ref(value);
  else if (ref) (ref as React.MutableRefObject<T | null>).current = value;
}

/** Puts a sliding layer (the thumb or the highlight) over `to`, relative to the capsule. */
function place(cap: HTMLElement, el: HTMLElement, to: Element | null, snap: boolean) {
  if (!to) {
    el.classList.remove(styles.glideHoverOn!);
    return;
  }
  const c = cap.getBoundingClientRect();
  const r = to.getBoundingClientRect();
  const k = bcGlideScale(cap);
  if (snap) el.classList.add(...styles.glideSnap!.split(" "));
  el.style.transform = `translate(${(r.left - c.left) / k}px, ${(r.top - c.top) / k}px)`;
  el.style.width = `${r.width / k}px`;
  el.style.height = `${r.height / k}px`;
  if (el.dataset.layer === 'hover') el.classList.add(styles.glideHoverOn!);
  if (snap) raf2(() => el.classList.remove(...styles.glideSnap!.split(" ")));
}

/** Marks the capsule `data-wrap` when its crumbs run over more than one line: the track then drops the pill radius. */
function markWrap(cap: HTMLElement | null, list: HTMLElement | null) {
  const first = list?.firstElementChild;
  const last = list?.lastElementChild;
  if (!cap || !first || !last) return;
  const wrapped = last.getBoundingClientRect().top - first.getBoundingClientRect().top > first.getBoundingClientRect().height / 2;
  if (wrapped) cap.dataset.wrap = 'true';
  else delete cap.dataset.wrap;
}

/** Marks the crumbs that start a wrapped line `data-line-start`: their separator is hidden
 *  (a line that begins with a mark looks broken). Reads the layout, never changes it. */
function markLineStarts(list: HTMLElement | null) {
  if (!list) return;
  const items = Array.from(list.children) as HTMLElement[];
  items.forEach((li, i) => {
    const prev = items[i - 1];
    const starts = prev !== undefined && li.offsetTop - prev.offsetTop > li.offsetHeight / 2;
    if (starts) li.dataset.lineStart = '';
    else delete li.dataset.lineStart;
  });
}

export const Breadcrumbs = forwardRef<HTMLElement, BreadcrumbsProps>(
  (
    {
      items,
      appearance = 'trail',
      separator = 'chevron',
      maxItems,
      collapseBelow = NARROW_BELOW,
      itemsBeforeCollapse = 1,
      itemsAfterCollapse = 1,
      collapse = 'expand',
      fit = false,
      wrap = true,
      expandLabel: expandLabelProp,
      expanded: expandedProp,
      onExpandedChange,
      renderCollapsed,
      onNavigate,
      linkAs,
      truncationTooltip = true,
      'aria-label': ariaLabelProp,
      className,
      end,
      ...rest
    },
    ref,
  ) => {
    const t = useMessages(enNavigationBreadcrumbs);
    const glide = appearance === 'glide';
    const ariaLabel = ariaLabelProp ?? t('navigation.breadcrumbs.label');
    const [expandedState, setExpanded] = useState(false);
    const expanded = expandedProp ?? expandedState;
    const navRef = useRef<HTMLElement | null>(null);
    const listRef = useRef<HTMLOListElement | null>(null);
    const measureRef = useRef<HTMLOListElement>(null);
    // Set by the `…` button so focus lands on the first revealed crumb once the full
    // trail has rendered (the button itself unmounts, which would drop focus to <body>).
    const focusRevealed = useRef(false);
    const lastIndex = items.length - 1;
    // Changes only when the trail does (items is often a fresh array every render).
    const trailKey = items.map((c, i) => c.id ?? `${i}:${c.label ?? ''}`).join('\u0000');

    useEffect(() => {
      if (!expanded || !focusRevealed.current) return;
      focusRevealed.current = false;
      const rows = Array.from(listRef.current?.children ?? []).slice(itemsBeforeCollapse);
      for (const row of rows) {
        const target = row.querySelector<HTMLElement>('a[href], button');
        if (target) {
          target.focus({ preventScroll: true });
          break;
        }
      }
    }, [expanded, itemsBeforeCollapse]);

    const expand = () => {
      focusRevealed.current = true;
      setExpanded(true);
      onExpandedChange?.(true);
    };
    const setNav = useCallback(
      (el: HTMLElement | null) => {
        navRef.current = el;
        setRef(ref, el);
      },
      [ref],
    );

    // Narrow containers: collapse automatically (as if maxItems were 3) below
    // `collapseBelow`, measured on the trail's own box, not the viewport.
    const [narrow, setNarrow] = useState(false);
    useEffect(() => {
      const el = navRef.current;
      if (!collapseBelow || !el || typeof ResizeObserver === 'undefined') return undefined;
      // An unmeasured box (0, as in a test DOM) never counts as narrow.
      const update = () => {
        const w = el.getBoundingClientRect().width;
        setNarrow(w > 0 && w < collapseBelow);
      };
      const ro = new ResizeObserver(update);
      ro.observe(el);
      update();
      return () => ro.disconnect();
    }, [collapseBelow]);

    // Fit: fold as many crumbs as it takes to fit one line (oldest first).
    const [fitHidden, setFitHidden] = useState(0);
    const fitApi = useRef<BcFitFoldApi | null>(null);
    useIsomorphicLayoutEffect(() => {
      const nav = navRef.current;
      const measure = measureRef.current;
      if (!fit || !nav || !measure) return undefined;
      fitApi.current = attachFitFold({ nav, measure, onFit: setFitHidden });
      return () => {
        fitApi.current?.destroy();
        fitApi.current = null;
      };
    }, [fit]);
    useIsomorphicLayoutEffect(() => {
      fitApi.current?.refresh();
    }, [trailKey]);

    const fitting = fit;
    const oneLine = fitting || !wrap;
    // A wrapped trail: hide the separator of a crumb that starts a line (the width is kept, so the wrap holds).
    useIsomorphicLayoutEffect(() => {
      if (!oneLine) markLineStarts(listRef.current);
    });
    useEffect(() => {
      const el = navRef.current;
      if (oneLine || !el || typeof ResizeObserver === 'undefined') return undefined;
      const ro = new ResizeObserver(() => markLineStarts(listRef.current));
      ro.observe(el);
      return () => ro.disconnect();
    }, [oneLine]);
    // Website phones: Home (icon only) … current page.
    let before = narrow ? Math.min(itemsBeforeCollapse, 1) : itemsBeforeCollapse;
    let after = narrow ? 1 : itemsAfterCollapse;
    let effectiveMax = narrow ? Math.min(maxItems ?? NARROW_MAX_ITEMS, NARROW_MAX_ITEMS) : maxItems;
    if (fitting) {
      const hidden = Math.min(fitHidden, Math.max(0, items.length - 2));
      before = 1;
      after = items.length - 1 - hidden;
      effectiveMax = hidden > 0 ? items.length - hidden : undefined;
    }
    const collapsed =
      effectiveMax != null &&
      items.length > effectiveMax &&
      // Only collapse when the `…` would actually hide at least one crumb.
      items.length > before + after &&
      (!expanded || fitting);
    const hiddenIndices = collapsed
      ? Array.from({ length: items.length - before - after }, (_, i) => before + i)
      : [];

    // Collapsed: keep N leading + ellipsis + M trailing crumbs (WAI-ARIA pattern).
    const slots: Slot[] = collapsed
      ? [
          ...items.slice(0, before).map((crumb, i) => ({ kind: 'crumb', crumb, index: i }) as Slot),
          { kind: 'ellipsis' },
          ...items
            .slice(items.length - after)
            .map((crumb, i) => ({ kind: 'crumb', crumb, index: items.length - after + i }) as Slot),
        ]
      : items.map((crumb, i) => ({ kind: 'crumb', crumb, index: i }) as Slot);

    const menuName = (crumb: BreadcrumbCrumb) =>
      crumb.menuLabel ??
      t('navigation.breadcrumbs.menu', { label: crumb.label ?? t('navigation.breadcrumbs.currentPage') });

    const label = (hidden: number) =>
      typeof expandLabelProp === 'function'
        ? expandLabelProp(hidden)
        : (expandLabelProp ??
          (collapse === 'menu'
            ? hidden === 1
              ? t('navigation.breadcrumbs.hiddenOne')
              : t('navigation.breadcrumbs.hiddenMany', { n: hidden })
            : t('navigation.breadcrumbs.expand')));

    // ── Glide: the capsule's thumb (current page) and highlight (pointer / focus) ──
    const capRef = useRef<HTMLDivElement>(null);
    const thumbRef = useRef<HTMLSpanElement>(null);
    const hoverRef = useRef<HTMLSpanElement>(null);
    const glideTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    const land = useRef(false);
    const [leaving, setLeaving] = useState(-1);
    const thumbHome = (snap: boolean) => {
      markWrap(capRef.current, listRef.current);
      const cur = listRef.current?.querySelector('[aria-current="page"]') ?? null;
      if (capRef.current && thumbRef.current) place(capRef.current, thumbRef.current, cur, snap);
    };
    const glideHover = (a: Element | null) => {
      const cap = capRef.current;
      const hov = hoverRef.current;
      if (!cap || !hov) return;
      if (!a) {
        hov.classList.remove(styles.glideHoverOn!);
        return;
      }
      place(cap, hov, a, !hov.classList.contains(styles.glideHoverOn!));
    };
    useIsomorphicLayoutEffect(() => {
      if (!glide) return;
      thumbHome(true);
      if (land.current) {
        land.current = false;
        const links = listRef.current?.querySelectorAll<HTMLElement>('a');
        links?.item(links.length - 1)?.focus({ preventScroll: true });
      }
    }, [trailKey, glide]);
    useEffect(() => {
      const el = capRef.current;
      if (!glide || !el || typeof ResizeObserver === 'undefined') return undefined;
      const ro = new ResizeObserver(() => thumbHome(true));
      ro.observe(el);
      return () => ro.disconnect();
    }, [glide]);
    useEffect(() => () => clearTimeout(glideTimer.current), []);

    const activate = (crumb: BreadcrumbCrumb, index: number, e: ReactMouseEvent<HTMLElement>) => {
      if (!onNavigate) return;
      if (!glide) {
        onNavigate(crumb, index, e);
        return;
      }
      // Glide: slide the thumb to the picked crumb while the deeper ones fold away,
      // then open it.
      e.preventDefault();
      if (leaving >= 0) return;
      glideHover(null);
      const link = e.currentTarget;
      if (capRef.current && thumbRef.current) place(capRef.current, thumbRef.current, link, false);
      setLeaving(index);
      glideTimer.current = setTimeout(
        () => {
          land.current = true;
          setLeaving(-1);
          onNavigate(crumb, index, e);
        },
        reducedMotionNow() ? 0 : glideMs(),
      );
    };

    const sep = (crumb?: BreadcrumbCrumb) =>
      crumb?.separator !== undefined ? (
        crumb.separator
      ) : (
        <BreadcrumbSeparator type={separator} />
      );

    const crumbElement = (crumb: BreadcrumbCrumb, index: number, measuring: boolean) => {
      const isCurrent = index === lastIndex;
      // A leading crumb with an `iconName` shows the icon only on a narrow trail (as the
      // website look did); `iconLabel` then names it.
      const iconOnly = index === 0 && crumb.iconName !== undefined && crumb.icon !== false;
      const label =
        narrow && (iconOnly || crumb.compact) && crumb.iconLabel !== undefined ? crumb.iconLabel : crumb.label;
      const props: Record<string, unknown> = {
        ...(label !== undefined && { label }),
        ...(crumb.icon !== undefined && { icon: crumb.icon }),
        ...(crumb.iconName !== undefined && { iconName: crumb.iconName }),
        ...(crumb.lead !== undefined && { lead: crumb.lead }),
        active: isCurrent,
        compact: !!crumb.compact || iconOnly,
        shape: glide ? 'capsule' : 'default',
        truncationTooltip: truncationTooltip && !measuring,
        ...(crumb.className !== undefined && { className: crumb.className }),
      };
      // The current page (and the measured copy) is plain text, not a Tab stop.
      if (measuring || isCurrent) {
        Object.assign(props, { as: 'span' }, measuring ? {} : crumb.crumbProps);
      } else {
        Object.assign(
          props,
          crumb.href != null ? { as: 'a', href: crumb.href } : {},
          crumb['aria-label'] !== undefined ? { 'aria-label': crumb['aria-label'] } : {},
          crumb.href != null && linkAs ? { linkAs, ...crumb.linkProps } : {},
          crumb.crumbProps,
          {
            onClick: (e: ReactMouseEvent<HTMLElement>) => {
              crumb.crumbProps?.onClick?.(e);
              activate(crumb, index, e);
            },
          },
        );
      }
      return <BreadcrumbItem {...(props as unknown as BreadcrumbItemProps)} />;
    };

    const renderTrailCrumb = (crumb: BreadcrumbCrumb, index: number) => {
      const rows = crumb.menu;
      const el = crumb.render ? crumb.render() : crumbElement(crumb, index, false);
      if (rows && rows.length > 0) {
        const name = menuName(crumb);
        return (
          <span className={styles.group} data-crumb-group="">
            {el}
            <CrumbMenu rows={rows} label={name} {...crumb.menuProps}>
              {(tr: CrumbMenuTrigger) => (
                <BreadcrumbsChevron
                  ref={tr.ref}
                  aria-label={name}
                  {...(crumb.menuIcon !== undefined && { icon: crumb.menuIcon })}
                  {...tr.props}
                />
              )}
            </CrumbMenu>
          </span>
        );
      }
      return el;
    };

    const renderEllipsis = (measuring: boolean) => {
      const hidden = measuring
        ? Math.max(1, items.length - 2)
        : hiddenIndices.length;
      if (renderCollapsed) {
        return renderCollapsed({
          hidden: hiddenIndices.map((i) => items[i]!),
          indices: hiddenIndices,
          expand,
          measuring,
        });
      }
      if (measuring) {
        return (
          <BreadcrumbCollapseButton
            aria-label={label(hidden)}
            tabIndex={-1}
            {...(collapse === 'menu' ? { count: hidden } : {})}
          />
        );
      }
      if (collapse === 'menu') {
        return (
          <CrumbMenu
            rows={hiddenIndices.map((i) => {
              const c = items[i]!;
              return {
                label: c.label ?? '',
                ...(c.href != null && { href: c.href }),
              };
            })}
            label={t('navigation.breadcrumbs.hiddenMenu')}
          >
            {(tr) => <BreadcrumbCollapseButton ref={tr.ref} count={hidden} aria-label={label(hidden)} {...tr.props} />}
          </CrumbMenu>
        );
      }
      return <BreadcrumbCollapseButton aria-label={label(hidden)} onClick={expand} />;
    };

    const list = (
      <ol
        ref={listRef}
        className={clsx(styles.trailList, glide && styles.glideList)}
        {...(glide && {
          onPointerOver: (e: React.PointerEvent<HTMLOListElement>) => {
            const a = (e.target as Element).closest('a');
            if (a) glideHover(a);
          },
          onFocus: (e: React.FocusEvent<HTMLOListElement>) => {
            const a = (e.target as Element).closest('a');
            if (a) glideHover(a);
          },
          onBlur: () => glideHover(null),
        })}
      >
        {slots.map((slot, k) => {
          if (slot.kind === 'ellipsis') {
            return (
              <li key="more" className={styles.trailItem}>
                {k > 0 ? sep() : null}
                {renderEllipsis(false)}
              </li>
            );
          }
          const { crumb, index } = slot;
          const isCurrent = index === lastIndex;
          return (
            <li
              key={isCurrent ? 'current' : (crumb.id ?? `c${index}`)}
              className={clsx(
                styles.trailItem,
                isCurrent && styles.trailCurrent,
                glide && leaving >= 0 && index > leaving && styles.glideOut,
                crumb.itemClassName,
              )}
            >
              {k > 0 ? sep(crumb) : null}
              {crumb.before}
              {renderTrailCrumb(crumb, index)}
              {crumb.after}
            </li>
          );
        })}
        {end != null ? <li className={styles.trailItem}>{end}</li> : null}
      </ol>
    );

    const measure = fitting ? (
      <div className={styles.measureBox} aria-hidden="true" {...inertProps(true)}>
        <ol ref={measureRef} className={styles.measure}>
          {items.map((crumb, i) => (
            <li key={crumb.id ?? `m${i}`} className={styles.trailItem}>
              {i > 0 ? sep(crumb) : null}
              {crumb.render ? (
                // a crumb drawn by its block is measured as drawn (its lead, its own menu button)
                crumb.render()
              ) : crumb.menu?.length ? (
                <span className={styles.group}>
                  {crumbElement(crumb, i, true)}
                  <BreadcrumbsChevron tabIndex={-1} />
                </span>
              ) : (
                crumbElement(crumb, i, true)
              )}
            </li>
          ))}
          {end != null ? (
            <li className={styles.trailItem} data-fit-extra="">
              {end}
            </li>
          ) : null}
          <li className={styles.trailItem}>
            {sep()}
            {renderEllipsis(true)}
          </li>
        </ol>
      </div>
    ) : null;

    const nav = (
      <nav
        ref={setNav}
        aria-label={ariaLabel}
        data-narrow={narrow ? '' : undefined}
        className={clsx(styles.trail, oneLine && styles.trailOne, !glide && className)}
        {...(glide ? {} : rest)}
      >
        {list}
        {measure}
      </nav>
    );

    if (!glide) return nav;
    return (
      <div
        ref={capRef}
        className={clsx(styles.glide, className)}
        {...(rest as HTMLAttributes<HTMLDivElement>)}
        onPointerLeave={(e) => {
          glideHover(null);
          rest.onPointerLeave?.(e);
        }}
      >
        <span ref={hoverRef} className={styles.glideHover} data-layer="hover" aria-hidden="true" />
        <span ref={thumbRef} className={styles.glideThumb} aria-hidden="true" />
        {nav}
      </div>
    );
  },
);

Breadcrumbs.displayName = 'Breadcrumbs';
