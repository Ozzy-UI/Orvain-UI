import { BareInput } from '../../../BareInput';
import { useIsomorphicLayoutEffect } from '../../../../internal/useIsomorphicLayoutEffect';
import { useSearchCombo } from './useSearchCombo';
import { ComboList } from './ComboList';
import { useNavbarEnv } from './context';
import { useFit, useGlide, useNotifications, usePrefersReducedMotion } from './hooks';
import { FlatButton } from '../../../FlatButton';
import { RollText } from '../../../RollText';
import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';
import { placeGlide, type ComboPlacement, type NavbarSearchItem, cssRect } from '@orvain/utils';
import { clsx } from 'clsx';
import { type CSSProperties, useCallback, useEffect, useId, useRef, useState } from 'react';
import { AccountChip } from './AccountChip';
import { AccountMenu } from './AccountMenu';
import { Bell } from './Bell';
import { Brand } from './Brand';
import { FieldTrigger } from '../../../FieldTrigger';
import { Ic } from './Ic';
import { IconButton } from '../../../IconButton';
import { iconSearch01 } from '@orvain/icons';
import { KbdKey } from '../../../KbdKey';
import { NotificationsMenu } from './NotificationsMenu';
import { PageGhost } from './PageGhost';
import { Toast } from './Toast';
import { VisuallyHidden } from '../../../VisuallyHidden';

export type AppLook = 'refined' | 'glide' | 'ink';

export interface AppBarProps {
  look: AppLook;
  /** The page the bar starts on (index into the pages). */
  defaultPage?: number | undefined;
  onNavigate?: ((label: string) => void) | undefined;
  /** A page was chosen. */
  onPageChange?: ((index: number) => void) | undefined;
  onSignOut?: (() => void) | undefined;
}

const A0_PLACEMENT: ComboPlacement = { min: 340, align: 'end', from: 'anchor' };

const A2_PLACEMENT: ComboPlacement = { min: 360, max: 560, align: 'start', from: 'anchor' };

/** The page links, with a highlight that slides to the current one. */
function usePages(nav: React.RefObject<HTMLElement | null>, act: React.RefObject<HTMLElement | null>, initial: number, say: (m: string) => void, onPage: (i: number) => void, label: (i: number) => string) {
  const { root } = useNavbarEnv();
  const [page, setPage] = useState(initial);
  const place = useCallback(
    (snap: boolean) => {
      const n = nav.current;
      const a = act.current;
      const cur = n?.querySelector<HTMLElement>('a[aria-current="page"]');
      if (n && a && cur && cur.offsetParent !== null) placeGlide(a, cur, n, styles.on!, snap);
    },
    [nav, act],
  );
  useIsomorphicLayoutEffect(() => {
    place(!act.current?.classList.contains(styles.on!));
  }, [page, place, act]);
  useEffect(() => {
    const n = nav.current;
    if (!n) return;
    // The links can move without the row changing size (they wrap, the bar folds, fonts load): watch all of it.
    const again = () => requestAnimationFrame(() => place(true));
    const ro = new ResizeObserver(again);
    ro.observe(n);
    const host = root.current;
    if (host) ro.observe(host);
    n.querySelectorAll('a').forEach((a) => ro.observe(a));
    const mo = host ? new MutationObserver(again) : null;
    if (host) mo?.observe(host, { attributes: true, attributeFilter: ['data-fit', 'data-phone'] });
    void document.fonts?.ready.then(again);
    window.addEventListener('resize', again);
    return () => {
      ro.disconnect();
      mo?.disconnect();
      window.removeEventListener('resize', again);
    };
  }, [nav, place, root]);
  const choose = (i: number) => {
    setPage(i);
    onPage(i);
    say(label(i));
  };
  return { page, choose };
}

/**
 * The app top bar in its three looks: Refined (search grows out of its icon), Glide (orders
 * arrive at the bell) and Ink (a command field, ⌘K). The account menu and the
 * notifications are the shared panel language in all three.
 */
export function AppBar({ look, defaultPage = 0, onNavigate, onPageChange, onSignOut }: AppBarProps) {
  const { content, t, say, root, setFit, fit } = useNavbarEnv();
  const app = content.app;
  const ink = look === 'ink';
  const rm = usePrefersReducedMotion();
  const bar = useRef<HTMLElement>(null);
  const nav = useRef<HTMLElement>(null);
  const gl = useRef<HTMLSpanElement>(null);
  const act = useRef<HTMLSpanElement>(null);
  const bell = useRef<HTMLButtonElement>(null);
  const chip = useRef<HTMLButtonElement>(null);
  const searchBtn = useRef<HTMLButtonElement>(null);
  const cmdBtn = useRef<HTMLButtonElement>(null);
  const cmdBtnId = useId();
  const sgr = useRef<HTMLDivElement>(null);
  const sgrInput = useRef<HTMLInputElement>(null);
  const spacer = useRef<HTMLSpanElement>(null);
  const cmdField = useRef<HTMLDivElement>(null);
  const cmdInput = useRef<HTMLInputElement>(null);
  const notes = useNotifications(app.notifications);
  const [bellOpen, setBellOpen] = useState(false);
  const [acctOpen, setAcctOpen] = useState(false);
  const [acctFocus, setAcctFocus] = useState<'first' | 'last'>('first');

  const nameOf = (i: number) => app.pages[i] ?? '';
  const { page, choose } = usePages(nav, act, defaultPage, say, (i) => {
    onPageChange?.(i);
    onNavigate?.(nameOf(i));
  }, (i) => t('data.navbar.pageNamed', { name: nameOf(i) }));
  useGlide(nav, gl);
  const { refit } = useFit(root, bar, ['', 'two'], (s) => {
    setFit(s);
    setSearchOpen(false);
    setCmdOpen(false);
  });
  void refit;
  const cmdId = useId();

  /* ── Refined: the search grows out of its icon ── */
  const [searchOpen, setSearchOpen] = useState(false);
  const [sw, setSw] = useState(260);
  const [sover, setSover] = useState(false);
  const sgrCombo = useSearchCombo({
    groups: app.search.slice(1, 3),
    label: t('data.navbar.searchResults'),
    placement: A0_PLACEMENT,
    anchor: () => sgr.current,
    bar: () => bar.current,
    onPick: (it) => {
      say(t('data.navbar.opening', { target: it.title }));
      closeSgr(true);
    },
    onEscape: () => closeSgr(true),
  });
  useEffect(() => {
    if (root.current) root.current.dataset.sover = String(sover);
  }, [sover, root]);
  const openSgr = () => {
    if (searchOpen) return;
    const free = fit.phone ? 0 : (spacer.current?.offsetWidth ?? 0) + 32;
    setSover(free < 200);
    setSw(Math.min(280, free));
    setSearchOpen(true);
    setTimeout(() => {
      sgrInput.current?.focus();
      sgrCombo.open();
    }, rm ? 0 : 160);
  };
  const closeSgr = (focus: boolean) => {
    sgrCombo.close();
    setSearchOpen(false);
    setSover(false);
    if (focus) searchBtn.current?.focus();
  };

  /* ── Ink: the command field ── */
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdStyle, setCmdStyle] = useState<CSSProperties>({});
  const cmdGeo = useCallback(() => {
    const b = bar.current!;
    const br = cssRect(b);
    const brand = cssRect(b.querySelector<HTMLElement>('[data-brand]')!);
    const c = cssRect(cmdBtn.current!);
    const phone = root.current?.dataset.phone === 'true';
    const left = phone ? 10 : brand.right - br.left + 14;
    const right = phone ? br.width - 10 : c.right - br.left;
    return { left, width: right - left, cl: c.left - br.left, cw: c.width, top: c.top - br.top - 2 };
  }, [root]);
  const cmdCombo = useSearchCombo({
    groups: app.search,
    label: t('data.navbar.results'),
    placement: A2_PLACEMENT,
    anchor: () => cmdField.current,
    bar: () => bar.current,
    onPick: (it: NavbarSearchItem) => {
      if (it.page != null) {
        closeCmd(false);
        choose(it.page);
        setTimeout(() => nav.current?.querySelector<HTMLElement>(`a[data-i="${it.page}"]`)?.focus(), 0);
      } else {
        say(t('data.navbar.opening', { target: it.title }));
        closeCmd(true);
      }
    },
    onEscape: () => closeCmd(true),
  });
  useEffect(() => {
    if (root.current) root.current.dataset.cmd = String(cmdOpen);
  }, [cmdOpen, root]);
  const closeCmd = (focus: boolean) => {
    cmdCombo.close();
    setCmdOpen(false);
    if (focus) setTimeout(() => cmdBtn.current?.focus(), 0);
  };
  useIsomorphicLayoutEffect(() => {
    if (!cmdOpen) return;
    const g0 = cmdGeo();
    setCmdStyle({ left: g0.cl, width: g0.cw, top: g0.top });
    void cmdField.current?.offsetWidth;
    const g1 = cmdGeo();
    setCmdStyle({ left: g1.left, width: g1.width, top: g0.top });
    const id = setTimeout(() => {
      cmdInput.current?.focus();
      cmdCombo.open();
    }, rm ? 0 : 220);
    return () => clearTimeout(id);
     
  }, [cmdOpen]);

  // ⌘K opens the command field and G then a letter jumps pages, while focus is in the block.
  useEffect(() => {
    if (!ink || !root.current) return;
    const el = root.current;
    let gOn = false;
    let gT: ReturnType<typeof setTimeout> | undefined;
    const key = (e: KeyboardEvent) => {
      const typing = (e.target as Element).matches?.('input, textarea, [contenteditable="true"]');
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        e.stopPropagation();
        setCmdOpen(true);
        return;
      }
      if (typing || e.metaKey || e.ctrlKey || e.altKey || !bar.current?.contains(e.target as Node)) return;
      const k = e.key.toLowerCase();
      if (gOn && k.length === 1 && 'hopcr'.includes(k)) {
        e.preventDefault();
        gOn = false;
        clearTimeout(gT);
        const i = 'hopcr'.indexOf(k);
        choose(i);
        setTimeout(() => nav.current?.querySelector<HTMLElement>(`a[data-i="${i}"]`)?.focus(), 0);
      } else if (k === 'g') {
        gOn = true;
        clearTimeout(gT);
        gT = setTimeout(() => {
          gOn = false;
        }, 1200);
      }
    };
    el.addEventListener('keydown', key);
    return () => {
      el.removeEventListener('keydown', key);
      clearTimeout(gT);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ink, root]);

  /* ── Glide: news arrives at the bell ── */
  const [orders, setOrders] = useState(app.orderCount);
  const nextNo = useRef(app.firstOrderNo);
  const [toast, setToast] = useState<{ no: number; who: string; amount: string; away: boolean } | null>(null);
  const [ring, setRing] = useState(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const simulate = () => {
    if (toast) return;
    const no = nextNo.current++;
    const a = app.arrivals[no % app.arrivals.length]!;
    setToast({ no, who: a.who, amount: a.amount, away: false });
    say(t('data.navbar.newOrderSay', { no, who: a.who, amount: a.amount }));
    timers.current.push(
      setTimeout(() => setToast((x) => (x ? { ...x, away: true } : x)), 2300),
    );
  };
  const arrived = () => {
    if (!toast) return;
    const { no, who, amount } = toast;
    setToast(null);
    notes.add({ id: `o${no}`, title: t('data.navbar.placedOrder', { who, no }), meta: `${amount} · ${t('data.navbar.justNow')}`, unread: true, icon: 'bag', tone: 'success' });
    setOrders((o) => o + 1);
    setRing((r) => r + 1);
  };

  const owner = app.owner;
  const links = app.pages.map((p, i) => (
    <a
      key={p}
      href={`#page-${i}`}
      className={clsx(styles.nl, styles.bf)}
      data-gi
      data-i={i}
      aria-current={i === page ? 'page' : undefined}
      onClick={(e) => {
        e.preventDefault();
        choose(i);
      }}
    >
      {p}
      {look === 'glide' && i === 1 ? (
        <>
          {' '}
          <span className={clsx(styles.cnt, styles.hot)}>
            <RollText look="chars" direction="up" value={String(orders)} className={styles.roll} />
          </span>
        </>
      ) : null}
    </a>
  ));
  const onPagesKey = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const list = [...(nav.current?.querySelectorAll<HTMLElement>('a[data-i]') ?? [])];
    const i = list.indexOf(document.activeElement as HTMLElement);
    if (i < 0) return;
    e.preventDefault();
    list[(i + (e.key === 'ArrowRight' ? 1 : -1) + list.length) % list.length]?.focus();
  };

  return (
    <>
      <header ref={bar} data-bar className={clsx(styles.bar, styles.abar, ink && styles.ink)}>
        <Brand label={t('data.navbar.homeOf', { name: app.store })} onHome={() => say(t('data.navbar.homeOf', { name: app.store }))} app={{ name: app.store, sub: app.sub }} />
        {/* Arrow keys move between the page links. */}
        {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */}
        <nav ref={nav} className={clsx(styles.nav, styles.pages, look === 'glide' && styles.tr)} aria-label={t('data.navbar.pagesNav')} onKeyDown={onPagesKey}>
          <span ref={gl} className={styles.gl} aria-hidden="true" />
          <span ref={act} className={look === 'glide' ? styles.thumb : styles.act} aria-hidden="true" />
          {links}
        </nav>
        <span ref={spacer} className={clsx(styles.sp, styles.sp0)} />
        <div className={clsx(styles.acts, styles.ush)}>
          {look === 'refined' ? (
            <div ref={sgr} className={clsx(styles.sgr, searchOpen && styles.open)} style={{ '--sw': `${sw}px` } as CSSProperties}>
              <IconButton ref={searchBtn} size={40} shape="round" icon={iconSearch01} className={clsx(styles.nbIb, styles.sgrBtn, styles.nf)} aria-label={t('data.navbar.search')} aria-expanded={searchOpen} onClick={openSgr} />
              <BareInput
                size={40}
                inheritColor
                className={styles.sgrControl}
                ref={sgrInput}
                type="text"
                placeholder={app.searchPlaceholder}
                aria-label={t('data.navbar.searchAll')}
                tabIndex={searchOpen ? 0 : -1}
                autoComplete="off"
                onBlur={() => setTimeout(() => { if (document.activeElement !== sgrInput.current && searchOpen) closeSgr(false); }, 0)}
                {...sgrCombo.inputProps}
              />
            </div>
          ) : look === 'glide' ? (
            <IconButton size={40} shape="round" icon={iconSearch01} className={clsx(styles.nbIb, styles.nf)} aria-label={t('data.navbar.search')} />
          ) : (
            <FieldTrigger
              ref={cmdBtn}
              id={cmdBtnId}
              size={40}
              pill
              tone="inverted"
              chevron={false}
              className={clsx(styles.ck, styles.nf)}
              aria-label={`${app.commandLabel} ⌘K` /* the keycaps show, so the name says them too */}
              aria-labelledby={cmdBtnId /* its own label names it, also on a phone where the text is folded away */}
              aria-keyshortcuts="Meta+K Control+K"
              expanded={cmdOpen}
              onClick={() => setCmdOpen(true)}
              leadingIcon={<Ic n="search" />}
              placeholder={app.commandLabel}
              trailing={
                <span className={styles.kseq} aria-hidden="true">
                  <KbdKey size="xs" className={styles.kbd}>⌘</KbdKey>
                  <KbdKey size="xs" className={styles.kbd}>K</KbdKey>
                </span>
              }
            />
          )}
          <Bell ref={bell} unread={notes.unread} expanded={bellOpen} ring={ring} onClick={() => setBellOpen((o) => !o)} onOpenMenu={() => setBellOpen(true)} />
          <span className={styles.divv} aria-hidden="true" />
          <AccountChip
            flat
            ink={ink}
            person={{ name: owner.name, image: owner.image }}
            sub={owner.role}
            showName
            ref={chip}
            expanded={acctOpen}
            label={t('data.navbar.accountOfRole', { name: owner.name, role: owner.role ?? '' })}
            onClick={() => setAcctOpen((o) => !o)}
            onOpenMenu={(last) => { setAcctFocus(last ? 'last' : 'first'); setAcctOpen(true); }}
          />
        </div>
        {cmdOpen ? (
          <div
            ref={cmdField}
            className={styles.cmdf}
            style={cmdStyle}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setTimeout(() => { if (cmdField.current && !cmdField.current.contains(document.activeElement)) closeCmd(false); }, 0);
            }}
          >
            <Ic n="search" size={17} />
            <VisuallyHidden as="label" htmlFor={cmdId}>
              {app.commandLabel}
            </VisuallyHidden>
            <BareInput size={44} inheritColor ref={cmdInput} id={cmdId} type="text" autoComplete="off" spellCheck={false} placeholder={app.commandPlaceholder} {...cmdCombo.inputProps} />
            <KbdKey size="xs" className={styles.kbd}>{t('data.navbar.esc')}</KbdKey>
          </div>
        ) : null}
      </header>
      {toast ? <Toast order={toast.no} who={toast.who} amount={toast.amount} away={toast.away} bell={bell.current} bar={bar.current} onGone={arrived} /> : null}
      <ComboList {...sgrCombo.listProps} />
      <ComboList {...cmdCombo.listProps} />
      <NotificationsMenu open={bellOpen} trigger={bell.current} list={notes.list} onRead={notes.read} onReadAll={notes.readAll} onClose={(restore) => { setBellOpen(false); if (restore) bell.current?.focus(); }} />
      <AccountMenu
        open={acctOpen}
        trigger={chip.current}
        person={owner}
        showRole
        focus={acctFocus}
        onClose={(restore) => {
          setAcctOpen(false);
          if (restore) chip.current?.focus();
        }}
        onSignOut={() => {
          say(t('data.navbar.signedOutDemo'));
          onSignOut?.();
        }}
      />
      <PageGhost app />
      {look === 'glide' ? (
        <div className={styles.stageCtl}>
          <FlatButton variant="secondary" intent="neutral" size="xsm" pill rightIcon={false} swapLeftIcon={<Ic n="plus" size={15} />} onClick={simulate} disabled={!!toast}>
            {t('data.navbar.simulate')}
          </FlatButton>
        </div>
      ) : null}
    </>
  );
}
