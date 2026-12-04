import {
  forwardRef,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { clsx } from 'clsx';
import { iconCheckStraight, type IconSource } from '@orvain/icons';
import type { IconProps } from '../Icon';
import { IconBase } from '../Icon/IconBase';
import { DropdownMenuItem } from '../DropdownMenuItem';
import { HorizontalTabItem, type HorizontalTabItemCountLook, type HorizontalTabItemProps } from '../HorizontalTabItem';
import { useTabIndicatorSlide } from '../../internal/tabIndicatorSlide';
import { GlideLayer, glideHostClass, useGlideHighlight } from '../../internal/useGlideHighlight';
import { enNavigationTabs, fitTabs, placeTabIndicator } from '@orvain/utils';
import { useIsomorphicLayoutEffect } from '../../internal/useIsomorphicLayoutEffect';
import { useMessages } from '../../internal/useMessages';
import { usePresence } from '../../internal/usePresence';
import { floatingClass, useFloating } from '../../internal/useFloating';
import { useControllableState } from '../../internal/useControllableState';
import { useDismiss } from '../../internal/useDismiss';
import { useListNavigation } from '../../internal/useListNavigation';
import { NavTrack, type NavTrackIndicator, type NavTrackMore } from '../../internal/NavTrack';
import { ScrollFade } from '../ScrollFade';
import styles from '@orvain/styles/components/HorizontalTabMenu/HorizontalTabMenu.module.css';
import navStyles from '@orvain/styles/internal/NavTrack.module.css';

/** A tab described as an object — for icons, counts or a disabled tab. */
export interface HorizontalTabMenuItem {
  /** Visible label (also the tab's `title`, so an ellipsized label stays readable). */
  label: string;
  /** Figma "left icon" / "swap left" — leading glyph. */
  icon?: IconSource;
  /** Figma "number" — count rendered in the red badge. */
  count?: number;
  /** Greys the tab out; arrow keys and Home/End skip it. */
  disabled?: boolean;
  /** `appearance="imageCard"`: the picture of the card (its `label` names the tab). */
  image?: string;
  /** `appearance="imageCard"`: which part of the picture stays in view when it is cropped to
   *  the card, as a CSS `object-position` ("50% 30%"). Default the centre. */
  imagePosition?: string;
  /** `appearance="imageCard"`: forces the hover or focus look, for docs and visual tests. */
  state?: 'default' | 'hover' | 'focus';
  /** A 5px dot after the label: `true` shows it (this tab holds something, e.g. a section with
   *  text), `false` keeps its place empty so the tab does not change width when it appears. */
  dot?: boolean;
  /** DOM id of the tab. Default: generated. */
  id?: string;
  /** Id of the panel this tab controls (`aria-controls`). Several tabs may name one shared
   *  panel. Default: the panel `renderPanel` draws for the tab, if any. */
  panelId?: string;
  /** How this tab's count is drawn, overriding the menu's `countLook` (`underline` and `pill` only). */
  countLook?: HorizontalTabItemCountLook;
  /** `as="nav"`: where the link points. Default `#`. */
  href?: string;
}

/**
 * Look of the tabs: the ruled, brand-underlined `line` tabs (default); `underline`, quiet text
 * tabs with a 2px ink line that slides under the active one; `pill`, tabs whose active one sits
 * on a soft pill that slides between them; or `imageCard`, a row of photo cards.
 *
 * With `as="nav"` the links take the nav looks: `underline` (and `line`) 52px links on a 1px
 * rule with a bar under the current one; `pill` 40px links, radius 20, padding 10/16, 14/600 on
 * a sliding grey pill; `subtle` (nav only) the same links at radius 12, padding 8/12.
 */
export type HorizontalTabMenuAppearance = 'line' | 'underline' | 'pill' | 'subtle' | 'imageCard';

/** Semantics: `tabs` (WAI-ARIA tabs that switch a panel, default) or `nav` (links in a `<nav>`
 *  landmark, the current one marked `aria-current="page"`, for moving between pages). */
export type HorizontalTabMenuAs = 'tabs' | 'nav';

/** How counts are drawn. Tabs: a muted figure (`plain`), a grey `pill` or a `brand` pill.
 *  `as="nav"` adds a `dot` on the link and `stack` (a small pill on the icon, the label under the
 *  icon); there `plain` and `pill` both draw the nav's grey pill. */
export type HorizontalTabMenuCountLook = HorizontalTabItemCountLook | 'dot' | 'stack';

/** `as="nav"`: the shape of the current link's indicator. `auto` (default) is `line` for the
 *  underline look and `fill` for the others. See `NavTrackIndicator`. */
export type HorizontalTabMenuIndicator = 'auto' | NavTrackIndicator;
/** `imageCard` height: `md` 64px with radius 14 (default), `sm` 48px with radius 12 for narrow containers. */
export type HorizontalTabMenuImageSize = 'md' | 'sm';

/** `imageCard` caption, see `imageCaption`. */
export type HorizontalTabMenuImageCaption = 'pill' | 'scrim';

/** How keyboard focus relates to selection (WAI-ARIA tabs).
 *  - `automatic` — arrow keys move focus AND select (light panels). Default.
 *  - `manual`    — arrow keys only move focus; Enter/Space selects (panels that load data). */
export type HorizontalTabMenuActivation = 'automatic' | 'manual';

export interface HorizontalTabMenuProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  /** `tabs` (default) — a tablist that switches panels. `nav` — links in a `<nav>` landmark
   *  (name it with `aria-label`): the current link carries `aria-current="page"`, every link is in
   *  the Tab order, the arrow keys, Home and End move between links, Space follows a link. One
   *  indicator slides to the current link. `renderPanel`, `activation`, `button` and
   *  `imageCard` are not used. */
  as?: HorizontalTabMenuAs;
  /** The tabs, left-to-right (Figma "✌️ Quantity" = `items.length`). A string
   *  is a label-only tab; an object adds an icon, a count or `disabled`. */
  items: (string | HorizontalTabMenuItem)[];
  /** Controlled active index. Omit for uncontrolled (see `defaultValue`). */
  value?: number;
  /** Uncontrolled initial active index. */
  defaultValue?: number;
  /** Fires with the newly-selected item index. */
  onValueChange?: (index: number) => void;
  /** Keyboard activation model — see `HorizontalTabMenuActivation`. */
  activation?: HorizontalTabMenuActivation;
  /**
   * Look of the tabs. `imageCard` draws each tab as a small photo card (`image` + `label`): the
   * selected card grows to 2.6 times the width of the others and shows its name, the others are
   * dimmed. For choosing between pictures; it pairs with a panel (`renderPanel`) that shows the
   * chosen one large. `button` and the items' `icon` and `count` are not used. Default `line`.
   */
  appearance?: HorizontalTabMenuAppearance;
  /** `appearance="imageCard"`: card height, `md` 64px (default) or `sm` 48px. A host can also
   *  set `--tab-card-height`, `--tab-card-radius` and `--tab-card-caption: none` from outside
   *  (for a container query). */
  imageSize?: HorizontalTabMenuImageSize;
  /** `appearance="imageCard"`: how the selected card names itself, `pill` a frosted dark pill
   *  in the corner (default) or `scrim` the name on a dark gradient along the card's foot. */
  imageCaption?: HorizontalTabMenuImageCaption;
  /** Item counts roll: each digit slides to its new figure when a count changes. */
  rollCount?: boolean;
  /** How counts are drawn in the `underline` and `pill` looks: a muted figure (`plain`, default),
   *  a grey `pill` or a `brand` pill. A tab's own `countLook` wins, so one tab can stand out.
   *  `as="nav"` adds `dot` and `stack` (see `HorizontalTabMenuCountLook`). */
  countLook?: HorizontalTabMenuCountLook;
  /** `as="nav"`: colour of the current link and its indicator, `ink` (default) or `brand`
   *  (label rgb(0,70,195), line rgb(0,92,248); on the pill looks a brand-tinted pill). */
  tone?: 'ink' | 'brand';
  /** `as="nav"`, underline look: thickness of the line under the current link, 2 (default) or 3px.
   *  Its top corners are rounded by the same amount. */
  lineWidth?: 2 | 3;
  /** `as="nav"`: shape of the current link's indicator. Default `auto`. */
  indicator?: HorizontalTabMenuIndicator;
  /** `as="nav"`: the indicator first stretches to cover both links, then its tail catches up,
   *  so a move reads as one gesture (an instant move under `prefers-reduced-motion`). */
  elastic?: boolean;
  /** Keep one row and fold what does not fit into "More" at the end, re-measured whenever the
   *  row resizes. `as="nav"`: a "More" link (its count is the sum of the folded ones); the
   *  current link never folds. `as="tabs"` (not `imageCard`): the first tabs that fit stay, the
   *  rest go under a "More" menu button after the tab list (a menu of DropdownMenuItem rows,
   *  the chosen one ticked); choosing a folded tab gives "More" its name and the selected look.
   *  The tab list then never scrolls. */
  fold?: boolean;
  /** `appearance="pill"` tabs: the pills sit in a grey capsule track and the selected one is a
   *  raised white thumb, 40px tall (the capsule of the tab blocks). Off by default. */
  track?: boolean;
  /** Tabs with `fold`: the word on the "More" button. Default `navigation.tabs.more` ("More"). */
  moreText?: string;
  /** Tabs with `fold`: the name of the "More" button while a folded tab is the selected one.
   *  Default: `moreLabel`, then the tab's label. */
  moreSelectedLabel?: (label: string) => string;
  /** `as="nav"`: focus ring colour, `brand` (default) or `neutral` ink. */
  focusRing?: 'brand' | 'neutral';
  /** `as="nav"`: every click on a link (or a "More" row), before it becomes current. Call
   *  `event.preventDefault()` to stay on the page (single-page apps, demos). */
  onLinkClick?: (index: number, event: MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => void;
  /** `as="nav"`: class names added to the nav's parts by part name (`trk` track, `ind`
   *  indicator, `gl` glide, `it` link, `lb` label, `cnt` count, `more`, ...), for a host that
   *  restyles them; a CSS module with those class names can be passed whole. */
  partClasses?: Readonly<Record<string, string>>;
  /** With `fold`: draw the More popup yourself (it gets the More link or button, the folded
   *  links or tabs, `close` and `pick`) instead of the menu of DropdownMenuItem rows. */
  renderMore?: (more: HorizontalTabMenuMore) => ReactNode;
  /** `underline` only: 32px tabs flush with their text, 18px apart, the line 15px under the row.
   *  The strip is exactly 32px tall. Default: 34px tabs with 12px side padding. */
  compact?: boolean;
  /** `underline` only: page tabs on a 1px hairline. 42px tabs flush with their text (2px each
   *  side), 22px apart, the count 7px after the label; no hover wash; the 2px line (radius 2)
   *  sits on the tab's bottom edge, over the hairline. The row wraps onto more lines when it
   *  does not fit, instead of scrolling. */
  ruled?: boolean;
  /** `underline` and `pill`: colour of the tabs that are not current. `muted` rgb(115,115,115)
   *  (default) or `secondary`, the darker grey of text on a fill (rgb(74,74,78) light), which
   *  also colours the current tab's count. */
  restingTone?: HorizontalTabMenuRestingTone;
  /** `activation="manual"`: a faint line previews the tab the arrows moved to, until Enter or
   *  Space opens it (or focus leaves the tabs). Off by default. */
  pendingLine?: boolean;
  /** One highlight layer glides to the hovered or focused tab and rests on the selected one
   *  (the motion of the website's pop menus and nav). `line` appearance only. Off by default; no
   *  animation under `prefers-reduced-motion`. Keyboard focus still draws the tab's ring.
   *  `as="nav"`: a lighter wash follows the pointer over the links; on by default there. */
  glide?: boolean;
  /** Figma "button" — render the trailing compact overflow ("more") button. */
  button?: boolean;
  /** Accessible name for the compact overflow button, and for the "More" menu button of tabs
   *  with `fold`. Default `navigation.tabs.more` ("More"). */
  moreLabel?: string;
  /** Fires when the compact overflow button is activated. */
  onMoreClick?: () => void;
  /** Set when the "more" button opens a menu: adds `aria-haspopup="menu"` and
   *  reflects the menu's open state as `aria-expanded`. */
  moreExpanded?: boolean;
  /** Renders the tab panel (`role="tabpanel"`) for the given tab. When set, each
   *  tab is linked to its panel via `aria-controls` / `aria-labelledby`. */
  renderPanel?: (index: number) => ReactNode;
  /** Overrides forwarded to each tab's leading `<Icon>`.
   *  @example <HorizontalTabMenu iconProps={{ size: 32, strokeWidth: 2 }} /> */
  iconProps?: Partial<IconProps>;
  /** Overrides forwarded to the inner `<HorizontalTabItem>`.
   *  @example <HorizontalTabMenu tabMenuItemProps={{ state: 'default', label: 'Label' }} /> */
  tabMenuItemProps?: Partial<HorizontalTabItemProps>;
}

/** What a `renderMore` popup gets: the More link, the folded links, `close` and `pick`. */
export type HorizontalTabMenuMore = NavTrackMore;

/** Colour of the tabs that are not current, see `restingTone`. */
export type HorizontalTabMenuRestingTone = 'muted' | 'secondary';

const toItem = (item: string | HorizontalTabMenuItem): HorizontalTabMenuItem =>
  typeof item === 'string' ? { label: item } : item;

export const HorizontalTabMenu = forwardRef<HTMLDivElement, HorizontalTabMenuProps>(
  (
    {
      as = 'tabs',
      items,
      value,
      defaultValue = 0,
      onValueChange,
      activation = 'automatic',
      appearance = 'line',
      imageSize = 'md',
      imageCaption = 'pill',
      glide: glideProp,
      rollCount = false,
      countLook = 'plain',
      tone = 'ink',
      lineWidth = 2,
      indicator = 'auto',
      elastic = false,
      fold = false,
      track = false,
      moreSelectedLabel,
      moreText,
      focusRing = 'brand',
      onLinkClick,
      partClasses,
      renderMore,
      compact = false,
      ruled = false,
      restingTone = 'muted',
      pendingLine = false,
      button = false,
      moreLabel: moreLabelProp,
      onMoreClick,
      moreExpanded,
      renderPanel,
      className,
      iconProps,
      tabMenuItemProps,
      'aria-label': ariaLabel,
      'aria-labelledby': ariaLabelledBy,
      ...rest
    },
    ref,
  ) => {
    const glide = glideProp ?? false;
    const t = useMessages(enNavigationTabs);
    const moreLabel = moreLabelProp ?? t('navigation.tabs.more');
    const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
    const baseId = useId();
    const tabs = items.map(toItem);
    const tabId = (index: number) => tabs[index]?.id ?? `${baseId}-tab-${index}`;
    const panelId = (index: number) => tabs[index]?.panelId ?? `${baseId}-panel-${index}`;
    // `aria-controls`: the tab's own `panelId`, else the panel drawn for it.
    const controlsOf = (index: number) => tabs[index]?.panelId ?? (renderPanel ? panelId(index) : undefined);

    const [active, setActive] = useControllableState({
      value,
      defaultValue,
      onChange: onValueChange,
      name: 'HorizontalTabMenu value',
    });
    // Fold (tabs): the first tabs that fit stay in the row, the rest sit under "More".
    const foldOn = fold && as !== 'nav' && appearance !== 'imageCard';
    const trackOn = track && (appearance === 'pill' || appearance === 'subtle');
    const [shown, setShown] = useState(tabs.length);
    const shownNow = foldOn ? Math.min(shown, tabs.length) : tabs.length;
    const foldedActive = foldOn && active >= shownNow;
    const [foldOpen, setFoldOpen] = useState(false);
    const stripRef = useRef<HTMLDivElement>(null);
    const rowRef = useRef<HTMLDivElement>(null);
    const foldMoreRef = useRef<HTMLButtonElement>(null);
    const foldMenuRef = useRef<HTMLDivElement>(null);
    const shownRef = useRef(shownNow);
    shownRef.current = shownNow;
    // The indicator slides to "More" when the selected tab is a folded one.
    const slideRefs = useMemo(
      () => ({
        get current() {
          return itemRefs.current.map((el, i) => (i >= shownRef.current ? foldMoreRef.current : el));
        },
      }),
      [],
    );
    useTabIndicatorSlide(slideRefs, active);
    // Keyboard-focused tab while focus is inside the list (manual activation
    // lets it differ from the selected tab); drives the roving tabindex.
    const [focused, setFocused] = useState<number | null>(null);
    // Set while an arrow / Home / End key is being handled, so automatic
    // activation selects what the key moved to (and focus alone doesn't).
    const movingByKey = useRef(false);

    // The tab list (a ScrollFade: its hidden edge(s) fade while tabs are scrolled out of view).
    const listRef = useRef<HTMLDivElement>(null);
    const glideOn = glide && appearance === 'line';
    const glideLayer = useGlideHighlight(listRef, glideOn, { items: '[role="tab"]', rest: '[role="tab"][aria-selected="true"]' });

    // Chromium's focus scroll does nothing when the target is partly visible, so
    // scroll the tab fully into the (scrollable) list ourselves.
    const reveal = (index: number) => {
      const el = itemRefs.current[index];
      if (!el || foldOn) return;
      const reduce =
        typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      el.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
    };

    // The effect below reads the latest `reveal` (which sees `foldOn`) without re-running on its change.
    const revealRef = useRef(reveal);
    revealRef.current = reveal;

    const select = (index: number) => {
      setActive(index);
      reveal(index);
    };

    // Keep the selected tab visible when the selection changes from outside.
    const mounted = useRef(false);
    useEffect(() => {
      if (!mounted.current) {
        mounted.current = true;
        return;
      }
      revealRef.current(active);
    }, [active]);

    // Horizontal tablist keyboard model (WAI-ARIA): Left/Right rove and wrap,
    // Home/End jump to the ends; disabled tabs are skipped. Automatic activation
    // selects the focused tab; manual activation leaves selection to
    // Enter/Space (the tab's native click).
    const tabNav = useListNavigation({
      count: tabs.length,
      isDisabled: (i) => !!tabs[i]?.disabled || i >= shownNow,
      orientation: 'horizontal',
      activeIndex: focused ?? (foldedActive ? 0 : active),
      onActiveIndexChange: (index) => {
        setFocused(index);
        if (!movingByKey.current) return;
        if (activation === 'automatic') select(index);
        else reveal(index);
      },
    });
    // On each tab (not the tablist): focus always sits on a tab (roving tabindex).
    const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
      tabMenuItemProps?.onKeyDown?.(event);
      if ((event.target as HTMLElement).getAttribute('role') !== 'tab') return;
      movingByKey.current = true;
      tabNav.onKeyDown(event);
      movingByKey.current = false;
    };

    // "More" menu — lists every tab so overflowed ones are reachable by mouse.
    const [menuOpen, setMenuOpen] = useState(false);
    const moreRef = useRef<HTMLButtonElement>(null);
    const menuRef = useRef<HTMLDivElement>(null);
    const { present: menuPresent } = usePresence(!!button && menuOpen && moreExpanded == null, menuRef);
    // 4px under the strip, 12px in from its right edge (under the "more" button).
    useFloating({
      open: menuPresent,
      anchor: () => menuRef.current?.parentElement ?? null,
      floating: menuRef,
      offset: 4,
      align: 'end',
      crossOffset: -12,
      rtl: false,
    });

    const menuNav = useListNavigation({ count: tabs.length, getLabel: (i) => tabs[i]?.label ?? '' });

    const closeMenu = (restoreFocus: boolean) => {
      setMenuOpen(false);
      if (restoreFocus) moreRef.current?.focus();
    };

    // On open, focus the checked item (its onFocus makes it the active one).
    useEffect(() => {
      if (!menuOpen) return;
      const list = Array.from(menuRef.current?.querySelectorAll<HTMLElement>('[role^="menuitem"]') ?? []);
      (list.find((el) => el.getAttribute('aria-checked') === 'true') ?? list[0])?.focus();
    }, [menuOpen]);

    useDismiss({
      open: menuOpen,
      ignore: [menuRef, moreRef],
      onDismiss: (reason) => closeMenu(reason === 'escape'),
    });

    // On each menu item, for the same reason.
    const onMenuKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
      if (menuNav.onKeyDown(event)) return;
      if (event.key === 'Tab') closeMenu(false);
    };

    const pickFromMenu = (index: number) => {
      if (tabs[index]?.disabled) return;
      setMenuOpen(false);
      select(index);
      const el = itemRefs.current[index];
      el?.focus();
      el?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    };

    const onListBlur = (event: FocusEvent<HTMLDivElement>) => {
      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(null);
    };

    // Pending line: under the tab the arrows moved to while it is not the selected one.
    const pendRef = useRef<HTMLSpanElement>(null);
    const pendingIndex = pendingLine && activation === 'manual' && focused != null && focused !== active ? focused : null;
    useIsomorphicLayoutEffect(() => {
      if (pendingIndex == null) return;
      const reduce = typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      placeTabIndicator(listRef.current, pendRef.current, itemRefs.current[pendingIndex] ?? null, 'line', reduce);
    }, [pendingIndex]);

    // Fold (tabs): measure the tabs and "More" against the strip on every resize.
    const fitRef = useRef<() => void>(() => undefined);
    fitRef.current = () => {
      const strip = stripRef.current;
      const more = foldMoreRef.current;
      if (!foldOn || !strip || !more) return;
      const widths = tabs.map((_, i) => itemRefs.current[i]?.offsetWidth ?? 0);
      if (widths.some((w) => !w)) return;
      const px = (el: Element | null, key: 'paddingLeft' | 'paddingRight' | 'columnGap') =>
        (el && parseFloat(getComputedStyle(el)[key])) || 0;
      const pad = px(rowRef.current, 'paddingLeft') + px(rowRef.current, 'paddingRight');
      setShown(fitTabs(widths, more.offsetWidth, strip.clientWidth - pad - 0.5, px(listRef.current, 'columnGap')));
    };
    const tabsKey = tabs.map((tab) => `${tab.label}:${tab.count ?? ''}`).join('|');
    useIsomorphicLayoutEffect(() => {
      fitRef.current();
    }, [foldOn, active, tabsKey, trackOn]);
    useEffect(() => {
      if (!foldOn) return undefined;
      const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => fitRef.current()) : undefined;
      if (stripRef.current) ro?.observe(stripRef.current);
      let live = true;
      if (typeof document !== 'undefined' && document.fonts?.ready) void document.fonts.ready.then(() => live && fitRef.current());
      return () => {
        live = false;
        ro?.disconnect();
      };
    }, [foldOn]);

    // The "More" menu of the folded tabs (APG menu button).
    const foldedTabs = foldOn ? tabs.map((tab, index) => ({ tab, index })).slice(shownNow) : [];
    const ownMore = !!renderMore;
    const { present: foldMenuPresent } = usePresence(foldOn && foldOpen && foldedTabs.length > 0 && !ownMore, foldMenuRef);
    useFloating({ open: foldMenuPresent, anchor: foldMoreRef, floating: foldMenuRef, offset: 4, align: 'end', rtl: false });
    const foldNav = useListNavigation({ count: foldedTabs.length, getLabel: (i) => foldedTabs[i]?.tab.label ?? '' });
    const closeFold = (restoreFocus: boolean) => {
      setFoldOpen(false);
      if (restoreFocus) foldMoreRef.current?.focus({ preventScroll: true });
    };
    const pickFolded = (index: number) => {
      if (tabs[index]?.disabled) return;
      setActive(index);
      closeFold(true);
    };
    useEffect(() => {
      if (!foldedTabs.length) setFoldOpen(false);
    }, [foldedTabs.length]);
    useEffect(() => {
      if (!foldOpen || ownMore) return;
      const rows = Array.from(foldMenuRef.current?.querySelectorAll<HTMLElement>('[role^="menuitem"]') ?? []);
      (rows.find((el) => el.getAttribute('aria-checked') === 'true') ?? rows[0])?.focus({ preventScroll: true });
    }, [foldOpen, ownMore]);
    useDismiss({ open: foldOpen && !ownMore, ignore: [foldMenuRef, foldMoreRef], onDismiss: (reason) => closeFold(reason === 'escape') });

    if (as === 'nav') {
      const navCount = countLook === 'brand' || countLook === 'dot' || countLook === 'stack' ? countLook : 'pill';
      return (
        <NavTrack
          ref={ref as Ref<HTMLElement>}
          items={tabs.map((tab) => ({ label: tab.label, icon: tab.icon, count: tab.count, href: tab.href, disabled: tab.disabled }))}
          value={active}
          onPick={(index) => setActive(index)}
          onLinkClick={onLinkClick}
          look={appearance === 'pill' ? 'pill' : appearance === 'subtle' ? 'subtle' : 'underline'}
          tone={tone}
          lineWidth={lineWidth}
          {...(indicator !== 'auto' && { indicator })}
          elastic={elastic}
          fold={fold}
          glide={glideProp ?? true}
          countLook={navCount}
          focusRing={focusRing}
          partClasses={partClasses}
          renderMore={renderMore}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
          className={className}
          {...(rest as HTMLAttributes<HTMLElement>)}
        />
      );
    }

    if (appearance === 'imageCard') {
      return (
        <div ref={ref} className={clsx(styles.root, className)} {...rest}>
          <div
            role="tablist"
            aria-orientation="horizontal"
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledBy}
            ref={listRef}
            data-size={imageSize}
            className={clsx(styles.imageList, imageSize === 'sm' && styles.imageSm, imageCaption === 'scrim' && styles.imageScrim)}
            style={{ gridTemplateColumns: tabs.map((_, i) => (i === active ? '2.6fr' : '1fr')).join(' ') }}
            onBlur={onListBlur}
          >
            {tabs.map((tab, index) => {
              const { ref: registerTab, ...roving } = tabNav.getItemProps(index);
              return (
                <button
                  key={index}
                  ref={(el) => {
                    itemRefs.current[index] = el;
                    registerTab?.(el);
                  }}
                  id={tabId(index)}
                  type="button"
                  role="tab"
                  aria-selected={index === active}
                  aria-controls={controlsOf(index)}
                  aria-label={tab.label}
                  title={tab.label}
                  disabled={tab.disabled}
                  style={tab.imagePosition ? ({ '--tab-card-image-position': tab.imagePosition } as CSSProperties) : undefined}
                  className={clsx(
                    styles.imageTab,
                    tab.state === 'hover' && styles.stateHover,
                    tab.state === 'focus' && styles.stateFocus,
                  )}
                  {...roving}
                  onClick={() => select(index)}
                  onKeyDown={onKeyDown}
                >
                  {tab.image && <img className={styles.imagePhoto} src={tab.image} alt="" draggable={false} />}
                  <span className={styles.imageLabel} aria-hidden="true">
                    {tab.label}
                  </span>
                </button>
              );
            })}
          </div>
          {renderPanel &&
            tabs.map((_, index) => (
              <div
                key={index}
                role="tabpanel"
                id={panelId(index)}
                aria-labelledby={tabId(index)}
                hidden={index !== active}
                tabIndex={0}
                className={styles.panel}
              >
                {index === active ? renderPanel(index) : null}
              </div>
            ))}
        </div>
      );
    }

    const itemLook = appearance === 'subtle' ? 'pill' : appearance;
    const listProps = {
      role: 'tablist',
      'aria-orientation': 'horizontal' as const,
      'aria-label': ariaLabel,
      'aria-labelledby': ariaLabelledBy,
      className: clsx(
        styles.list,
        appearance === 'underline' && styles.listUnderline,
        appearance === 'underline' && compact && styles.listCompact,
        appearance === 'underline' && ruled && styles.listRuled,
        (appearance === 'underline' || appearance === 'pill' || appearance === 'subtle') && restingTone === 'secondary' && styles.restSecondary,
        (appearance === 'pill' || appearance === 'subtle') && styles.listPill,
        foldOn && styles.listFold,
        glideOn && glideHostClass,
      ),
      onBlur: onListBlur,
    };
    const listBody = (
      <>
        {glideOn && <GlideLayer layerRef={glideLayer} />}
        {pendingLine && <span ref={pendRef} className={clsx(styles.pending, pendingIndex != null && styles.pendingOn)} aria-hidden="true" />}
        {tabs.map((tab, index) => {
          const { ref: registerTab, ...roving } = tabNav.getItemProps(index);
          const foldedTab = index >= shownNow;
          return (
            <HorizontalTabItem
              key={index}
              ref={(el) => {
                itemRefs.current[index] = el;
                registerTab?.(el);
              }}
              id={tabId(index)}
              aria-controls={controlsOf(index)}
              label={tab.label}
              title={tab.label}
              {...(tab.count != null && { count: tab.count })}
              look={itemLook}
              countLook={tab.countLook ?? (countLook === 'dot' || countLook === 'stack' ? 'pill' : countLook)}
              {...(tab.dot !== undefined && { dot: tab.dot })}
              rollCount={rollCount}
              leftIcon={tab.icon != null}
              leadingIcon={
                tab.icon != null ? (
                  <IconBase icon={tab.icon} size={20} strokeWidth={1.5} className={styles.leadingIcon} {...iconProps} />
                ) : undefined
              }
              rightIcon={false}
              disabled={tab.disabled}
              active={index === active}
              {...roving}
              {...(foldedTab && { tabIndex: -1, className: styles.foldGone })}
              onClick={() => select(index)} {...tabMenuItemProps}
              onKeyDown={onKeyDown}
            />
          );
        })}
      </>
    );
    const list = foldOn ? (
      <div {...listProps} ref={listRef}>
        {listBody}
      </div>
    ) : (
      <ScrollFade {...listProps} ref={listRef} orientation="horizontal" size={32}>
        {listBody}
      </ScrollFade>
    );
    const activeLabel = tabs[active]?.label ?? '';
    const foldMore = foldOn && (
      <HorizontalTabItem
        ref={foldMoreRef}
        menu
        open={foldOpen}
        look={itemLook}
        leftIcon={false}
        label={foldedActive ? activeLabel : (moreText ?? t('navigation.tabs.more'))}
        active={foldedActive}
        aria-haspopup="menu"
        aria-label={
          foldedActive ? (moreSelectedLabel ? moreSelectedLabel(activeLabel) : `${moreLabel}, ${activeLabel}`) : moreLabelProp
        }
        tabIndex={foldedTabs.length ? 0 : -1}
        className={clsx(styles.foldMore, !foldedTabs.length && styles.foldGone)}
        onClick={() => setFoldOpen((o) => !o)}
        onKeyDown={(event) => {
          if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && !foldOpen) {
            event.preventDefault();
            setFoldOpen(true);
          }
        }}
      />
    );

    return (
      <div ref={ref} className={clsx(styles.root, className)} {...rest}>
        <div ref={stripRef} className={clsx(styles.strip, appearance !== 'line' && styles.stripQuiet)}>
          {foldOn || trackOn ? (
            <div ref={rowRef} className={clsx(styles.row, trackOn && styles.track)}>
              {list}
              {foldMore}
            </div>
          ) : (
            list
          )}
          {foldMenuPresent && (
            <div ref={foldMenuRef} role="menu" aria-label={moreLabel} className={clsx(floatingClass, navStyles.menu)}>
              {foldedTabs.map(({ tab, index }, k) => {
                const { ref: register, ...roving } = foldNav.getItemProps(k);
                return (
                  <DropdownMenuItem
                    key={index}
                    ref={register as ((el: HTMLButtonElement | null) => void) | undefined}
                    role="menuitemradio"
                    aria-checked={index === active}
                    rowSize={36}
                    label={tab.label}
                    showLeading={tab.icon != null}
                    leading={tab.icon != null ? <IconBase icon={tab.icon} size={16} /> : undefined}
                    showCheckbox={false}
                    showSubLabel={false}
                    trailing={index === active ? <IconBase icon={iconCheckStraight} size={16} strokeWidth={2} /> : undefined}
                    disabled={tab.disabled ?? false}
                    {...roving}
                    onKeyDown={(event) => {
                      if (foldNav.onKeyDown(event)) return;
                      if (event.key === 'Tab') closeFold(false);
                    }}
                    onClick={() => pickFolded(index)}
                  />
                );
              })}
            </div>
          )}
          {foldOn && foldOpen && renderMore
            ? renderMore({
                anchor: foldMoreRef.current,
                items: foldedTabs.map(({ tab, index }) => ({
                  item: { label: tab.label, icon: tab.icon, count: tab.count, disabled: tab.disabled },
                  index,
                })),
                current: active,
                close: closeFold,
                pick: pickFolded,
              })
            : null}
          {button && (
            <button
              type="button"
              aria-label={moreLabel}
              ref={moreRef}
              aria-haspopup="menu"
              aria-expanded={moreExpanded ?? menuOpen}
              className={styles.more}
              onClick={() => {
                onMoreClick?.();
                if (moreExpanded == null) setMenuOpen((o) => !o);
              }}
            >
              {/* Figma "arrow-down-s-line" — filled 20px glyph. */}
              <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path d="M10 10.879L13.7125 7.1665L14.773 8.227L10 13L5.227 8.227L6.2875 7.1665L10 10.879Z" />
              </svg>
            </button>
          )}
          {menuPresent && (
            <div
              ref={menuRef}
              role="menu"
              aria-label={ariaLabel ?? moreLabel}
              className={clsx(floatingClass, styles.menu)}
            >
              {tabs.map((tab, index) => (
                <button
                  key={index}
                  type="button"
                  role="menuitemradio"
                  aria-checked={index === active}
                  aria-disabled={tab.disabled || undefined}
                  {...menuNav.getItemProps(index)}
                  onKeyDown={onMenuKeyDown}
                  onClick={() => pickFromMenu(index)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}
        </div>
        {renderPanel &&
          tabs.map((_, index) => (
            <div
              key={index}
              role="tabpanel"
              id={panelId(index)}
              aria-labelledby={tabId(index)}
              hidden={index !== active}
              tabIndex={0}
              className={styles.panel}
            >
              {index === active ? renderPanel(index) : null}
            </div>
          ))}
      </div>
    );
  },
);

HorizontalTabMenu.displayName = 'HorizontalTabMenu';
