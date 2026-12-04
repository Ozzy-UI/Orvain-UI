import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { clsx } from 'clsx';
import {
  enNavigationTabNav,
  enNavigationTabs,
  foldToFit,
  formatNavCount,
  hideIndicator,
  navKeyIndex,
  navVisible,
  placeIndicator,
  placeIndicatorElastic,
  relBox,
  rowFits,
  shapeBox,
  sumCounts,
  type NavShape,
} from '@orvain/utils';
import { iconChevronDown, iconMoreHorizontal, type IconSource } from '@orvain/icons';
import { IconBase } from '../components/Icon/IconBase';
import { DropdownMenuItem } from '../components/DropdownMenuItem';
import { LiveRegion } from '../components/LiveRegion';
import { VisuallyHidden } from '../components/VisuallyHidden';
import { RollText } from '../components/RollText';
import { Text } from '../components/Text';
import { useMessages } from './useMessages';
import { useIsomorphicLayoutEffect } from './useIsomorphicLayoutEffect';
import { usePresence } from './usePresence';
import { floatingClass, useFloating } from './useFloating';
import { useDismiss } from './useDismiss';
import { useListNavigation } from './useListNavigation';
import styles from '@orvain/styles/internal/NavTrack.module.css';

/** One link of a nav row. */
export interface NavTrackItem {
  label: string;
  icon?: IconSource | undefined;
  /** Count after the label (0 keeps its place and hides it; leave out for none). */
  count?: number | undefined;
  /** Where the link points. Default `#`. */
  href?: string | undefined;
  /** Greys the link out; it leaves the Tab order and the arrow keys skip it. */
  disabled?: boolean | undefined;
  /** Heading of the group the link sits in (vertical navs). Consecutive links with the same
   *  group share one heading. */
  group?: string | undefined;
}

/** The look of the links: `subtle` (40px links, radius 12, a grey pill slides), `pill` (radius
 *  20, padding 10/16), `underline` (52px links on a rule, a bar under the current one) or
 *  `dashboard` (full-width vertical rows). */
export type NavTrackLook = 'subtle' | 'pill' | 'underline' | 'dashboard';
/** The shape of the current link's indicator: `fill` (the whole link), `line` (a bar on the rule,
 *  inset 10px), `lineFull` (the link's full width), `tick` (a short vertical tick at the left
 *  edge) or `dash` (an 18px bar under the label's start). */
export type NavTrackIndicator = 'fill' | 'line' | 'lineFull' | 'tick' | 'dash';
/** How counts are drawn: a grey `pill`, a `brand` pill, a `dot` on the link or a small pill
 *  `stack`ed on the icon (the label then sits under the icon). */
export type NavTrackCountLook = 'pill' | 'brand' | 'dot' | 'stack';

const shapeOf: Record<NavTrackIndicator, NavShape> = { fill: 'pill', line: 'bar', lineFull: 'barWide', tick: 'tick', dash: 'headline' };

export interface NavTrackProps extends HTMLAttributes<HTMLElement> {
  items: NavTrackItem[];
  /** Index of the current link. */
  value: number;
  /** A link was chosen (click, Enter, Space or a More row). */
  onPick: (index: number) => void;
  /** Every click on a link, before it is chosen: call `event.preventDefault()` to stay on the page. */
  onLinkClick?: ((index: number, event: MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => void) | undefined;
  look?: NavTrackLook | undefined;
  orientation?: 'horizontal' | 'vertical' | undefined;
  tone?: 'ink' | 'brand' | undefined;
  lineWidth?: 2 | 3 | undefined;
  indicator?: NavTrackIndicator | undefined;
  elastic?: boolean | undefined;
  fold?: boolean | undefined;
  glide?: boolean | undefined;
  countLook?: NavTrackCountLook | undefined;
  focusRing?: 'brand' | 'neutral' | undefined;
  /** Class names added to the parts, by part name (see NavTrack.module.css). */
  partClasses?: Readonly<Record<string, string>> | undefined;
  start?: ReactNode;
  end?: ReactNode;
  /** `fold`: draws the More popup itself instead of the menu of DropdownMenuItem rows. It is
   *  rendered right after the nav while More is open. */
  renderMore?: ((more: NavTrackMore) => ReactNode) | undefined;
}

/** What a host's own More popup gets (see `renderMore`). */
export interface NavTrackMore {
  /** The More link the popup hangs from. */
  anchor: HTMLButtonElement | null;
  /** The folded links, with their index in `items`. */
  items: { item: NavTrackItem; index: number }[];
  /** Index of the current link. */
  current: number;
  /** Closes the popup; `restore` puts focus back on More. */
  close: (restore: boolean) => void;
  /** Makes a folded link current, closes the popup and focuses that link. */
  pick: (index: number) => void;
}

const reduced = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

type Cx = (...keys: (string | false | null | undefined)[]) => string;

function NavCount({ n, hot, cx }: { n: number; hot?: boolean; cx: Cx }) {
  const t = useMessages(enNavigationTabNav);
  return (
    <span className={cx('cnt', hot && 'hot', n === 0 && 'zero')}>
      <RollText look="chars" direction="up" value={n ? formatNavCount(n) : ''} decorative className={cx('roll')} />
      <VisuallyHidden>{n ? t('navigation.tabNav.unread', { count: formatNavCount(n) }) : ''}</VisuallyHidden>
    </span>
  );
}

/**
 * The link row behind `HorizontalTabMenu as="nav"` and `VerticalTabMenu appearance="dashboard"`:
 * links in a nav landmark with `aria-current="page"`, one sliding indicator (optionally
 * elastic), a pointer glide, rolling counts and an optional fold into "More".
 */
export const NavTrack = forwardRef<HTMLElement, NavTrackProps>(function NavTrack(props, ref) {
  const {
    items,
    value,
    onPick,
    onLinkClick,
    look = 'subtle',
    orientation = 'horizontal',
    tone = 'ink',
    lineWidth = 2,
    indicator,
    elastic = false,
    fold = false,
    glide = true,
    countLook = 'pill',
    focusRing = 'brand',
    partClasses,
    start,
    end,
    renderMore,
    className,
    ...rest
  } = props;
  const tn = useMessages(enNavigationTabNav);
  const tt = useMessages(enNavigationTabs);
  const cx: Cx = (...keys) => clsx(keys.map((k) => (k ? clsx((styles as Record<string, string>)[k], partClasses?.[k]) : undefined)));
  const shape = shapeOf[indicator ?? (look === 'underline' ? 'line' : 'fill')];
  const thick = lineWidth === 3 ? 3 : 2;

  const navRef = useRef<HTMLElement>(null);
  useImperativeHandle(ref, () => navRef.current as HTMLElement, []);
  const trkRef = useRef<HTMLDivElement>(null);
  const indRef = useRef<HTMLSpanElement>(null);
  const glRef = useRef<HTMLSpanElement>(null);
  const moreRef = useRef<HTMLButtonElement>(null);
  const links = useRef(new Map<number, HTMLAnchorElement>());
  const [hidden, setHidden] = useState<number[]>([]);
  const [moreOpen, setMoreOpen] = useState(false);
  const [said, setSaid] = useState('');
  const sayTimer = useRef(0);
  useEffect(() => () => window.clearTimeout(sayTimer.current), []);
  const curRef = useRef(value);
  curRef.current = value;
  const itemsRef = useRef(items);
  itemsRef.current = items;

  const counts: Record<string, number> = {};
  items.forEach((it, i) => {
    if (it.count != null) counts[String(i)] = it.count;
  });
  const countsKey = JSON.stringify(counts);
  // the hosts map their items on every render: re-measure only when the links really change
  const itemsKey = items.map((it) => `${it.label}\u0001${it.href ?? ''}\u0001${it.group ?? ''}\u0001${it.disabled ? 1 : 0}`).join('\u0002');
  const hiddenSum = sumCounts(counts, hidden.map(String));

  const place = useCallback(
    (snap: boolean) => {
      const trk = trkRef.current;
      const ind = indRef.current;
      if (!trk || !ind) return;
      const el = links.current.get(curRef.current);
      const target = el && !el.hidden ? el : moreRef.current && !moreRef.current.hidden ? moreRef.current : null;
      if (!target || !navVisible(target)) {
        hideIndicator(ind);
        return;
      }
      const inner =
        shape === 'pill' && countLook === 'stack' ? (target.querySelector<HTMLElement>('[data-icw]') ?? target) : target;
      const r = shapeBox(
        shape,
        relBox(inner, trk),
        shape === 'headline' ? parseFloat(getComputedStyle(inner).paddingLeft) || 12 : undefined,
        shape === 'bar' || shape === 'barWide' ? thick : 3,
      );
      if (elastic && !snap) placeIndicatorElastic(ind, r, reduced());
      else placeIndicator(ind, r, snap);
    },
    [shape, elastic, countLook, thick],
  );

  const refit = useCallback(() => {
    const trk = trkRef.current;
    const more = moreRef.current;
    if (!fold || !trk || !more) return;
    const list = itemsRef.current.flatMap((_, i) => {
      const el = links.current.get(i);
      return el ? [{ id: String(i), el }] : [];
    });
    const ids = foldToFit({
      items: list,
      more,
      current: String(curRef.current),
      fits: () => rowFits(trk, [...list.map((x) => x.el), more]),
    }).map(Number);
    setHidden((prev) => (prev.length === ids.length && prev.every((x, i) => x === ids[i]) ? prev : ids));
  }, [fold]);

  useIsomorphicLayoutEffect(() => {
    refit();
    place(false);
  }, [value, countsKey, itemsKey, refit, place]);

  useEffect(() => {
    const trk = trkRef.current;
    if (!trk) return;
    let raf = 0;
    const run = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        refit();
        place(true);
      });
    };
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(run) : null;
    ro?.observe(trk);
    links.current.forEach((el) => ro?.observe(el));
    void document.fonts?.ready.then(run);
    return () => {
      cancelAnimationFrame(raf);
      ro?.disconnect();
    };
  }, [refit, place, itemsKey]);

  // the pointer glide: a lighter wash that follows the pointer over the links
  useEffect(() => {
    const host = trkRef.current;
    const g = glRef.current;
    if (!host || !g || !glide) return;
    const over = (e: PointerEvent) => {
      const t = (e.target as Element).closest<HTMLElement>('[data-it]');
      if (t && host.contains(t) && navVisible(t)) placeIndicator(g, relBox(t, host));
    };
    const leave = () => hideIndicator(g);
    host.addEventListener('pointerover', over);
    host.addEventListener('pointerleave', leave);
    return () => {
      host.removeEventListener('pointerover', over);
      host.removeEventListener('pointerleave', leave);
    };
  }, [glide]);

  function choose(index: number) {
    const it = items[index];
    if (!it || it.disabled) return;
    onPick(index);
    window.clearTimeout(sayTimer.current);
    setSaid('');
    sayTimer.current = window.setTimeout(() => setSaid(tn('navigation.tabNav.currentPage', { label: it.label })), 30);
  }

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const trk = trkRef.current;
    if (!trk) return;
    const list = [...trk.querySelectorAll<HTMLElement>('[data-it]')].filter(
      (el) => navVisible(el) && el.getAttribute('aria-disabled') !== 'true',
    );
    const i = list.indexOf(document.activeElement as HTMLElement);
    if (i < 0) return;
    const n = navKeyIndex(e.key, i, list.length, orientation);
    if (n != null) {
      e.preventDefault();
      list[n]!.focus();
    } else if (e.key === ' ' && (e.target as HTMLElement).tagName === 'A') {
      e.preventDefault();
      (e.target as HTMLElement).click();
    } else if (e.key === 'ArrowDown' && e.target === moreRef.current && !moreOpen) {
      e.preventDefault();
      setMoreOpen(true);
    }
  }

  const ring = focusRing === 'neutral' ? 'nf' : 'bf';
  const renderLink = (it: NavTrackItem, index: number) => {
    const n = it.count;
    const glyph = it.icon ? <IconBase icon={it.icon} /> : null;
    const aria =
      countLook === 'stack' && n ? `${it.label}, ${tn('navigation.tabNav.unread', { count: formatNavCount(n) })}` : undefined;
    return (
      // eslint-disable-next-line jsx-a11y/role-supports-aria-props, jsx-a11y/anchor-is-valid -- aria-description is global in ARIA 1.3 (the plugin's role data predates it); a disabled link drops its href
      <a
        key={index}
        ref={(el) => {
          if (el) links.current.set(index, el);
          else links.current.delete(index);
        }}
        href={it.disabled ? undefined : (it.href ?? '#')}
        className={cx('it', ring)}
        data-it=""
        data-index={index}
        aria-current={index === value ? 'page' : undefined}
        aria-disabled={it.disabled || undefined}
        aria-description={aria}
        hidden={hidden.includes(index)}
        onClick={(e) => {
          onLinkClick?.(index, e);
          if (it.disabled) {
            e.preventDefault();
            return;
          }
          choose(index);
        }}
      >
        {countLook === 'dot' && n ? <span className={cx('dot')} aria-hidden="true" /> : null}
        {countLook === 'stack' ? (
          <span className={cx('icw')} data-icw="">
            {glyph}
            {n ? (
              <span className={cx('cntp')} aria-hidden="true">
                <RollText look="chars" direction="up" value={formatNavCount(n)} decorative className={cx('roll')} />
              </span>
            ) : null}
          </span>
        ) : (
          glyph
        )}
        <span className={cx('lb')}>{it.label}</span>
        {countLook !== 'stack' && n !== undefined ? <NavCount n={n} hot={countLook === 'brand'} cx={cx} /> : null}
      </a>
    );
  };

  let body: ReactNode;
  if (items.some((x) => x.group)) {
    const groups: { name: string; rows: [NavTrackItem, number][] }[] = [];
    items.forEach((it, i) => {
      const g = groups[groups.length - 1];
      if (g && g.name === (it.group ?? '')) g.rows.push([it, i]);
      else groups.push({ name: it.group ?? '', rows: [[it, i]] });
    });
    body = groups.map((g) => (
      <div key={g.name} className={cx('grpWrap')}>
        <Text as="p" variant="overlineUi" tone="inherit" className={cx('ovl', 'grpl')}>{g.name}</Text>
        <div className={cx('grp')} role="group" aria-label={g.name}>
          {g.rows.map(([it, i]) => renderLink(it, i))}
        </div>
      </div>
    ));
  } else {
    body = items.map(renderLink);
  }

  // "More": the links that do not fit, as DropdownMenuItem rows in a menu under the More link
  const hiddenItems = hidden.map((i) => [items[i], i] as const).filter((x): x is [NavTrackItem, number] => !!x[0]);
  const menuRef = useRef<HTMLDivElement>(null);
  const ownMore = !!renderMore;
  const { present: menuPresent } = usePresence(fold && moreOpen && hidden.length > 0 && !ownMore, menuRef);
  useFloating({ open: menuPresent, anchor: moreRef, floating: menuRef, offset: 4, align: 'end', rtl: false });
  const menuNav = useListNavigation({ count: hiddenItems.length, getLabel: (i) => hiddenItems[i]?.[0].label ?? '' });
  const closeMore = (restore: boolean) => {
    setMoreOpen(false);
    if (restore) moreRef.current?.focus({ preventScroll: true });
  };
  useEffect(() => {
    if (!hidden.length) setMoreOpen(false);
  }, [hidden.length]);
  useEffect(() => {
    if (!moreOpen || ownMore) return;
    menuRef.current?.querySelector<HTMLElement>('[role^="menuitem"]')?.focus({ preventScroll: true });
  }, [moreOpen, ownMore]);
  useDismiss({ open: moreOpen && !ownMore, ignore: [menuRef, moreRef], onDismiss: (reason) => closeMore(reason === 'escape') });

  const nav = (
    <nav
      ref={navRef}
      className={clsx(
        cx('tnav'),
        look === 'underline' && styles.lookUnderline,
        look === 'pill' && styles.lookPill,
        look === 'subtle' && styles.lookSubtle,
        look === 'dashboard' && styles.lookDashboard,
        tone === 'brand' && styles.toneBrand,
        lineWidth === 3 && styles.line3,
        className,
      )}
      {...rest}
    >
      {start}
      {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions -- APG: arrows, Home and End on the links bubble to the track */}
      <div ref={trkRef} className={cx('trk', orientation === 'vertical' && 'v')} onKeyDown={onKeyDown}>
        <span ref={glRef} className={cx('gl')} aria-hidden="true" />
        <span ref={indRef} className={cx('ind')} data-indicator="" aria-hidden="true" />
        {body}
        {fold ? (
          // eslint-disable-next-line jsx-a11y/role-supports-aria-props -- aria-description is global in ARIA 1.3; the plugin's role data predates it
          <button
            ref={moreRef}
            type="button"
            className={cx('it', 'more', ring)}
            data-it=""
            data-more=""
            aria-haspopup="true"
            aria-expanded={moreOpen}
            aria-description={
              hidden.length
                ? hiddenSum
                  ? tn('navigation.tabNav.moreLabelUnread', { count: hidden.length, unread: formatNavCount(hiddenSum) })
                  : tn('navigation.tabNav.moreLabel', { count: hidden.length })
                : undefined
            }
            hidden={hidden.length === 0}
            onClick={() => setMoreOpen((o) => !o)}
          >
            <IconBase icon={iconMoreHorizontal} className={cx('dots')} />
            <span className={cx('lb')}>{tt('navigation.tabs.more')}</span>
            <NavCount n={hiddenSum} hot cx={cx} />
            <IconBase icon={iconChevronDown} className={cx('chev')} />
          </button>
        ) : null}
      </div>
      {end}
      <LiveRegion message={said} role="status" />
      {menuPresent ? (
        <div ref={menuRef} role="menu" aria-label={tt('navigation.tabs.more')} className={clsx(floatingClass, styles.menu)}>
          {hiddenItems.map(([it, index], k) => {
            const { ref: register, ...roving } = menuNav.getItemProps(k);
            return (
              <DropdownMenuItem
                key={index}
                ref={register as ((el: HTMLButtonElement | null) => void) | undefined}
                href={it.href ?? '#'}
                rowSize={36}
                label={it.label}
                showLeading={!!it.icon}
                leading={it.icon ? <IconBase icon={it.icon} size={16} /> : undefined}
                showCheckbox={false}
                trailing={it.count ? formatNavCount(it.count) : undefined}
                aria-current={index === value ? 'page' : undefined}
                {...roving}
                onKeyDown={(e) => {
                  if (menuNav.onKeyDown(e)) return;
                  if (e.key === 'Tab') closeMore(false);
                }}
                onClick={(e) => {
                  onLinkClick?.(index, e);
                  closeMore(false);
                  choose(index);
                  requestAnimationFrame(() => links.current.get(index)?.focus({ preventScroll: true }));
                }}
              />
            );
          })}
        </div>
      ) : null}
    </nav>
  );
  if (!renderMore) return nav;
  return (
    <>
      {nav}
      {fold && moreOpen && hiddenItems.length
        ? renderMore({
            anchor: moreRef.current,
            items: hiddenItems.map(([item, index]) => ({ item, index })),
            current: value,
            close: closeMore,
            pick: (index) => {
              closeMore(false);
              choose(index);
              requestAnimationFrame(() => links.current.get(index)?.focus({ preventScroll: true }));
            },
          })
        : null}
    </>
  );
});
NavTrack.displayName = 'NavTrack';
