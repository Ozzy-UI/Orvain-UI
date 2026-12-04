import {
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  useState,
  type AnchorHTMLAttributes,
  type ElementType,
  type HTMLAttributes,
  type LiHTMLAttributes,
  type MouseEvent as ReactMouseEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react';
import { clsx } from 'clsx';
import { iconMoreHorizontalRounded, type IconSource } from '@orvain/icons';
import {
  attachFitFold,
  bcGlideScale,
  moduleClass,
  enNavigationBreadcrumbs,
  reducedMotionNow,
  type BcFitFoldApi,
} from '@orvain/utils';
import { BreadcrumbItem, type BreadcrumbItemProps } from '../BreadcrumbItem';
import { BreadcrumbSeparator, type BreadcrumbSeparatorType, type BreadcrumbSeparatorProps } from '../BreadcrumbSeparator';
import { IconButton } from '../IconButton';
import { IconBase } from '../Icon/IconBase';
import { useMessages } from '../../internal/useMessages';
import { useIsomorphicLayoutEffect } from '../../internal/useIsomorphicLayoutEffect';
import { BreadcrumbsChevron } from './BreadcrumbsChevron';
import { CrumbMenu, type CrumbMenuTrigger } from './CrumbMenu';
import styles from '@orvain/styles/components/Breadcrumbs/Breadcrumbs.module.css';

/** One entry of a crumb's menu (a sibling page). */
export interface BreadcrumbMenuItem {
  label: string;
  href: string;
}

/** What a crumb's own menu gets to open itself: spread on the chevron button. */
export interface BreadcrumbChevronProps {
  ref?: Ref<HTMLButtonElement>;
  'aria-haspopup'?: 'menu' | boolean;
  'aria-expanded'?: boolean;
  'aria-controls'?: string | undefined;
  'aria-label'?: string;
  onClick?: () => void;
  onKeyDown?: (e: React.KeyboardEvent<HTMLButtonElement>) => void;
}

/** Draws the crumb's chevron menu button (its own button, after the crumb). */
export type BreadcrumbChevron = (props: BreadcrumbChevronProps) => ReactElement;

/** Attributes for a crumb or label element (handlers, a data attribute, aria-describedby…). */
export type BreadcrumbElementProps = HTMLAttributes<HTMLElement> &
  Record<`data-${string}`, string | undefined>;

/** One breadcrumb segment. Rendered as a {@link BreadcrumbItem}. */
export interface BreadcrumbCrumb {
  /** Stable key (defaults to the position). */
  id?: string;
  /** Visible label. */
  label?: string;
  /** Render the leading glyph. Figma look: default `true`. Trail looks: a 16px glyph, on
   *  when `iconName` is given, else off (pass `true` for the house). */
  icon?: boolean;
  /** Leading glyph name (defaults to the house). In the trail looks, giving one draws it, and
   *  on the first crumb it shows alone while the trail is narrow (phones). */
  iconName?: IconSource;
  /** The accessible name of an icon-only crumb (defaults to `label`); the Figma look's icon tooltip. */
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
  /** Sibling pages offered by the current (last) crumb's dropdown. Figma look: the crumb
   *  itself becomes the menu button. Trail look: same as `menu`. A bare `true` / empty list
   *  draws no chevron. */
  dropdown?: boolean | BreadcrumbMenuItem[];
  /** Sibling pages offered by ANY crumb (trail look): the chevron after the crumb is its
   *  own menu button; the rows are DropdownMenuItem links. */
  menu?: BreadcrumbMenuItem[];
  /** The chevron button's accessible name. Default "{label} menu". */
  menuLabel?: string;
  /** Your own menu behind the chevron (trail look): return it, drawing the chevron with
   *  `chevron(triggerProps)`. Wins over `menu`. */
  renderMenu?: (chevron: BreadcrumbChevron) => ReactNode;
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
  /** Attributes for the crumb's list item (trail looks). */
  itemProps?: LiHTMLAttributes<HTMLLIElement> & Record<`data-${string}`, string | undefined>;
  /** Draw the crumb yourself (trail looks), e.g. a crumb that is itself a menu button.
   *  The list item, separator, `before` and `after` stay Breadcrumbs'. */
  render?: () => ReactNode;
  /** Attributes for the crumb element (trail look). */
  crumbProps?: BreadcrumbElementProps;
  /** Attributes for the label element (trail look). */
  labelProps?: BreadcrumbElementProps;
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

export type BreadcrumbsAppearance = 'trail' | 'glide' | 'figma';
export type BreadcrumbsCollapse = 'expand' | 'menu';

export interface BreadcrumbsProps
  extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  /** The breadcrumb trail, root → current. The last crumb is the current page. */
  items: BreadcrumbCrumb[];
  /** `trail` (default): 32px crumbs, 14/600 current page, drawn 16px marks, hover only tints.
   *  `glide`: the trail in a grey capsule; the current page rests on a white thumb and a
   *  soft highlight glides under the crumb you point at or tab to. `figma`: the Figma
   *  "Breadcrumbs Group [1.0]" look (28px crumbs, underline hover). */
  appearance?: BreadcrumbsAppearance;
  /** Which {@link BreadcrumbSeparator} glyph sits between crumbs. */
  separator?: BreadcrumbSeparatorType;
  /** Collapse the trail behind a `…` when it has more than this many crumbs (Figma "5+"). */
  maxItems?: number;
  /** Container width (px) below which the trail collapses automatically, as if
   *  `maxItems` were 3, and compact crumbs drop their label. The width is the trail's own
   *  box (a ResizeObserver), not the viewport (the Figma look measures its parent). Default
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
  /** Overrides forwarded to every `<BreadcrumbSeparator>` rendered by this component.
   *  @example <Breadcrumbs pageSeparatorProps={{ type: 'chevron' }} /> */
  pageSeparatorProps?: Partial<BreadcrumbSeparatorProps>;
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

/** How long the glide thumb takes to reach a picked crumb before it opens. */
const GLIDE_MS = 230;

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
  if (snap) el.classList.add(styles.glideSnap!);
  el.style.transform = `translate(${(r.left - c.left) / k}px, ${(r.top - c.top) / k}px)`;
  el.style.width = `${r.width / k}px`;
  el.style.height = `${r.height / k}px`;
  if (el.dataset.layer === 'hover') el.classList.add(styles.glideHoverOn!);
  if (snap) raf2(() => el.classList.remove(styles.glideSnap!));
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
      pageSeparatorProps,
      end,
      ...rest
    },
    ref,
  ) => {
    const t = useMessages(enNavigationBreadcrumbs);
    const figma = appearance === 'figma';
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
      // The trail looks fill their container; the Figma look shrinks to fit, so it reads its parent.
      const el = figma ? navRef.current?.parentElement : navRef.current;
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
    }, [collapseBelow, figma]);

    // Fit: fold as many crumbs as it takes to fit one line (oldest first).
    const [fitHidden, setFitHidden] = useState(0);
    const fitApi = useRef<BcFitFoldApi | null>(null);
    useIsomorphicLayoutEffect(() => {
      const nav = navRef.current;
      const measure = measureRef.current;
      if (!fit || figma || !nav || !measure) return undefined;
      fitApi.current = attachFitFold({ nav, measure, onFit: setFitHidden });
      return () => {
        fitApi.current?.destroy();
        fitApi.current = null;
      };
    }, [fit, figma]);
    useIsomorphicLayoutEffect(() => {
      fitApi.current?.refresh();
    }, [trailKey]);

    const fitting = fit && !figma;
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
        reducedMotionNow() ? 0 : GLIDE_MS,
      );
    };

    // ── Figma look (Breadcrumbs Group [1.0]) ──
    if (figma) {
      const renderFigmaCrumb = (crumb: BreadcrumbCrumb, isCurrent: boolean) => {
        const iconLabel = crumb.iconLabel ?? crumb.label;
        const rows = isCurrent && Array.isArray(crumb.dropdown) ? crumb.dropdown : [];
        const shared = {
          active: isCurrent,
          // Website: every crumb is padded with the hover pill.
          fill: true,
          // Only the current page may carry the dropdown chevron, and only when a menu
          // sits behind it; trail links never do.
          rightChevron: rows.length > 0,
          // Phones: a leading crumb with an icon shows the icon only (website);
          // its label stays the accessible name via iconLabel.
          ...(crumb.label !== undefined && {
            label: narrow && crumb === items[0] && crumb.iconName !== undefined ? '' : crumb.label,
          }),
          ...(crumb.icon !== undefined && { icon: crumb.icon }),
          ...(crumb.iconName !== undefined && { iconName: crumb.iconName }),
          ...(iconLabel !== undefined && { iconLabel }),
          ...(crumb['aria-label'] !== undefined && { 'aria-label': crumb['aria-label'] }),
          ...(crumb.className !== undefined && { className: crumb.className }),
        };
        if (rows.length > 0) {
          return (
            <CrumbMenu rows={rows} label={menuName(crumb)}>
              {(tr) => <BreadcrumbItem ref={tr.ref} {...shared} {...tr.props} />}
            </CrumbMenu>
          );
        }
        if (crumb.href != null) return <BreadcrumbItem as="a" href={crumb.href} {...shared} />;
        // The current page is not navigation: plain text with aria-current, not a Tab stop.
        if (isCurrent) return <BreadcrumbItem as="span" {...shared} />;
        return <BreadcrumbItem {...shared} />;
      };
      return (
        <nav
          ref={setNav}
          aria-label={ariaLabel}
          className={clsx(styles.root, moduleClass(styles, separator), className)}
          {...rest}
        >
          <ol ref={listRef} className={styles.list}>
            {slots.map((slot, i) => {
              const isLastSlot = i === slots.length - 1;
              return (
                <li key={slot.kind === 'crumb' ? `c${slot.index}` : 'ellipsis'} className={styles.item}>
                  {slot.kind === 'ellipsis' ? (
                    <button
                      type="button"
                      className={styles.ellipsis}
                      aria-label={label(hiddenIndices.length)}
                      onClick={expand}
                    >
                      {/* No aria-expanded: the button removes itself once the trail expands. */}
                      <BreadcrumbSeparator
                        type="moreHorizontal"
                        {...pageSeparatorProps}
                        className={clsx(styles.ellipsisGlyph, pageSeparatorProps?.className)}
                      />
                    </button>
                  ) : (
                    renderFigmaCrumb(slot.crumb, slot.index === lastIndex)
                  )}
                  {!isLastSlot && <BreadcrumbSeparator type={separator} {...pageSeparatorProps} />}
                </li>
              );
            })}
          </ol>
        </nav>
      );
    }

    // ── Trail looks (trail, glide) ──
    const sep = (crumb?: BreadcrumbCrumb) =>
      crumb?.separator !== undefined ? (
        crumb.separator
      ) : (
        <BreadcrumbSeparator variant="trail" type={separator} {...pageSeparatorProps} />
      );

    const crumbElement = (crumb: BreadcrumbCrumb, index: number, measuring: boolean) => {
      const isCurrent = index === lastIndex;
      // A leading crumb with an `iconName` shows the icon only on a narrow trail (as the
      // website look did); `iconLabel` then names it.
      const iconOnly = index === 0 && crumb.iconName !== undefined && crumb.icon !== false;
      const label =
        narrow && (iconOnly || crumb.compact) && crumb.iconLabel !== undefined ? crumb.iconLabel : crumb.label;
      const props: Record<string, unknown> = {
        variant: 'trail',
        ...(label !== undefined && { label }),
        ...(crumb.icon !== undefined && { icon: crumb.icon }),
        ...(crumb.iconName !== undefined && { iconName: crumb.iconName }),
        ...(crumb.lead !== undefined && { lead: crumb.lead }),
        ...(crumb.labelProps !== undefined && { labelProps: crumb.labelProps }),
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

    const chevron: BreadcrumbChevron = ({ ref: chevronRef, ...props }) => (
      <BreadcrumbsChevron ref={chevronRef} {...props} />
    );

    const renderTrailCrumb = (crumb: BreadcrumbCrumb, index: number) => {
      const isCurrent = index === lastIndex;
      const rows =
        crumb.menu ?? (isCurrent && Array.isArray(crumb.dropdown) ? crumb.dropdown : undefined);
      const el = crumb.render ? crumb.render() : crumbElement(crumb, index, false);
      if (crumb.renderMenu) {
        return (
          <span className={styles.group}>
            {el}
            {crumb.renderMenu(chevron)}
          </span>
        );
      }
      if (rows && rows.length > 0) {
        const name = menuName(crumb);
        return (
          <span className={styles.group}>
            {el}
            <CrumbMenu rows={rows} label={name}>
              {(tr: CrumbMenuTrigger) => chevron({ ref: tr.ref, 'aria-label': name, ...tr.props } as BreadcrumbChevronProps)}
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
          <span className={styles.foldButton}>
            <IconBase icon={iconMoreHorizontalRounded} size={16} strokeWidth={1.6} />
            {collapse === 'menu' ? <span className={styles.foldCount}>{hidden}</span> : null}
          </span>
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
            {(tr) => (
              <button
                ref={tr.ref}
                type="button"
                className={styles.foldButton}
                aria-label={label(hidden)}
                {...tr.props}
              >
                <IconBase icon={iconMoreHorizontalRounded} size={16} strokeWidth={1.6} />
                <span className={styles.foldCount} aria-hidden="true">
                  {hidden}
                </span>
              </button>
            )}
          </CrumbMenu>
        );
      }
      return (
        <IconButton size={32} aria-label={label(hidden)} onClick={expand}>
          <IconBase icon={iconMoreHorizontalRounded} size={16} strokeWidth={1.6} />
        </IconButton>
      );
    };

    const oneLine = fitting || !wrap;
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
              {...crumb.itemProps}
              className={clsx(
                styles.trailItem,
                isCurrent && styles.trailCurrent,
                glide && leaving >= 0 && index > leaving && styles.glideOut,
                crumb.itemClassName,
                crumb.itemProps?.className,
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
      <div className={styles.measureBox} aria-hidden="true">
        <ol ref={measureRef} className={styles.measure}>
          {items.map((crumb, i) => (
            <li key={crumb.id ?? `m${i}`} className={styles.trailItem}>
              {i > 0 ? sep(crumb) : null}
              {crumbElement(crumb, i, true)}
            </li>
          ))}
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
        onPointerLeave={() => glideHover(null)}
        {...(rest as HTMLAttributes<HTMLDivElement>)}
      >
        <span ref={hoverRef} className={styles.glideHover} data-layer="hover" aria-hidden="true" />
        <span ref={thumbRef} className={styles.glideThumb} aria-hidden="true" />
        {nav}
      </div>
    );
  },
);

Breadcrumbs.displayName = 'Breadcrumbs';
