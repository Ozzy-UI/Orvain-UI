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
import { HorizontalTabItem, type HorizontalTabItemProps } from '../HorizontalTabItem';
import { useTabIndicatorSlide } from '../../internal/tabIndicatorSlide';
import { enNavigationTabs, fitTabs, placeTabIndicator, prefersReducedMotion } from '@orvain/utils';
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
  /** Figma "number" — count rendered in a soft neutral Badge. */
  count?: number;
  /** Greys the tab out; arrow keys and Home/End skip it. */
  disabled?: boolean;
  /** `appearance="imageCard"`: the picture of the card (its `label` names the tab). */
  image?: string;
  /** `appearance="imageCard"`: which part of the picture stays in view when it is cropped to
   *  the card, as a CSS `object-position` ("50% 30%"). Default the centre. */
  imagePosition?: string;
  /** A 5px dot after the label: `true` shows it (this tab holds something, e.g. a section with
   *  text), `false` keeps its place empty so the tab does not change width when it appears. */
  dot?: boolean;
  /** DOM id of the tab. Default: generated. */
  id?: string;
  /** Id of the panel this tab controls (`aria-controls`). Several tabs may name one shared
   *  panel. Default: the panel `renderPanel` draws for the tab, if any. */
  panelId?: string;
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

/** `as="nav"` only: how counts are drawn on the links. `plain` and `pill` draw the nav's grey
 *  pill, `brand` the brand pill, `dot` a dot on the link and `stack` a small pill on the icon
 *  with the label under the icon. Tabs (`as="tabs"`) always draw the soft Badge. */
export type HorizontalTabMenuCountLook = 'plain' | 'pill' | 'brand' | 'dot' | 'stack';

/** `as="nav"`: the shape of the current link's indicator. `auto` (default) is `line` for the
 *  underline look and `fill` for the others. See `NavTrackIndicator`. */
export type HorizontalTabMenuIndicator = 'auto' | NavTrackIndicator;
/** How keyboard focus relates to selection (WAI-ARIA tabs).
 *  - `automatic` — arrow keys move focus AND select (light panels). Default.
 *  - `manual`    — arrow keys only move focus; Enter/Space selects (panels that load data). */
export type HorizontalTabMenuActivation = 'automatic' | 'manual';

export interface HorizontalTabMenuProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  /** `tabs` (default) — a tablist that switches panels. `nav` — links in a `<nav>` landmark
   *  (name it with `aria-label`): the current link carries `aria-current="page"`, every link is in
   *  the Tab order, the arrow keys, Home and End move between links, Space follows a link. One
   *  indicator slides to the current link. `renderPanel`, `activation` and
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
   * dimmed, the name sits on a dark scrim at its foot. For choosing between pictures; it pairs
   * with a panel (`renderPanel`) that shows the chosen one large. The items' `icon` and `count`
   * are not used. Default `line`.
   */
  appearance?: HorizontalTabMenuAppearance;
  /** `as="nav"` only: how counts are drawn on the links (see `HorizontalTabMenuCountLook`). Tabs
   *  always draw the soft Badge. */
  countLook?: HorizontalTabMenuCountLook;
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
  /** Tabs with `fold`: the accessible name of the "More" menu button. Default `navigation.tabs.more` ("More"). */
  moreLabel?: string;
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
  /** Renders the tab panel (`role="tabpanel"`) for the given tab. When set, each
   *  tab is linked to its panel via `aria-controls` / `aria-labelledby`. */
  renderPanel?: (index: number) => ReactNode;
  /** Overrides forwarded to each tab's leading `<Icon>`.
   *  @example <HorizontalTabMenu iconProps={{ size: 32, strokeWidth: 2 }} /> */
  iconProps?: Partial<IconProps>;
  /** Overrides forwarded to the inner `<HorizontalTabItem>`.
   *  @example <HorizontalTabMenu tabMenuItemProps={{ weight: 'thick' }} /> */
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
      countLook = 'plain',
      lineWidth = 2,
      indicator = 'auto',
      elastic = false,
      fold = false,
      track = false,
      onLinkClick,
      partClasses,
      renderMore,
      moreText,
      moreSelectedLabel,
      moreLabel: moreLabelProp,
      ruled = false,
      restingTone = 'muted',
      pendingLine = false,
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

    // Chromium's focus scroll does nothing when the target is partly visible, so
    // scroll the tab fully into the (scrollable) list ourselves.
    const reveal = (index: number) => {
      const el = itemRefs.current[index];
      if (!el || foldOn) return;
      const reduce =
        prefersReducedMotion();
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

    const onListBlur = (event: FocusEvent<HTMLDivElement>) => {
      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(null);
    };

    // Pending line: under the tab the arrows moved to while it is not the selected one.
    const pendRef = useRef<HTMLSpanElement>(null);
    const pendingIndex = pendingLine && activation === 'manual' && focused != null && focused !== active ? focused : null;
    useIsomorphicLayoutEffect(() => {
      if (pendingIndex == null) return;
      const reduce = prefersReducedMotion();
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
          lineWidth={lineWidth}
          {...(indicator !== 'auto' && { indicator })}
          elastic={elastic}
          fold={fold}
          countLook={navCount}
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
            className={styles.imageList}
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
                  className={styles.imageTab}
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
        appearance === 'underline' && ruled && styles.listRuled,
        (appearance === 'underline' || appearance === 'pill' || appearance === 'subtle') && restingTone === 'secondary' && styles.restSecondary,
        (appearance === 'pill' || appearance === 'subtle') && styles.listPill,
        foldOn && styles.listFold,
      ),
      onBlur: onListBlur,
    };
    const listBody = (
      <>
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
              {...(tab.dot !== undefined && { dot: tab.dot })}
              leftIcon={tab.icon != null}
              leadingIcon={
                tab.icon != null ? (
                  <IconBase icon={tab.icon} size={20} className={styles.leadingIcon} {...iconProps} />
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
