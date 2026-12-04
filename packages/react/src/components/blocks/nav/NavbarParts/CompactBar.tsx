import { useIsomorphicLayoutEffect } from '../../../../internal/useIsomorphicLayoutEffect';
import { FlatButton } from '../../../FlatButton';
import type { SheetEntry } from './NavSheet';
import { useNavbarEnv } from './context';
import { useDisclosureNav, useFit, useGlide } from './hooks';
import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';
import { placeGlide } from '@orvain/utils';
import { clsx } from 'clsx';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { HorizontalTabItem } from '../../../HorizontalTabItem';
import { AccountChip } from './AccountChip';
import { AccountMenu } from './AccountMenu';
import { Brand } from './Brand';
import { CompactSearch } from './CompactSearch';
import { Hamburger } from './Hamburger';
import { IconButton } from '../../../IconButton';
import { iconSearch01 } from '@orvain/icons';
import { NavPanel } from './NavPanel';
import { NavSheet } from './NavSheet';
import { PageGhost } from './PageGhost';

export type CompactLook = 'refined' | 'glide' | 'ink';

export interface CompactBarProps {
  look: CompactLook;
  defaultSignedIn?: boolean | undefined;
  onNavigate?: ((label: string) => void) | undefined;
  onSignedInChange?: ((signedIn: boolean) => void) | undefined;
}

/**
 * The compact bar in its three looks: Refined (the capsule with four menus), Glide (a
 * white thumb slides to the open menu) and Ink (a dark capsule whose search grows out
 * of the icon).
 */
export function CompactBar({ look, defaultSignedIn = false, onNavigate, onSignedInChange }: CompactBarProps) {
  const { content, t, say, root, setFit, fit } = useNavbarEnv();
  const ink = look === 'ink';
  const cp = content.compact;
  const user = content.user;
  const bar = useRef<HTMLElement>(null);
  const nav = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const gl = useRef<HTMLSpanElement>(null);
  const thumb = useRef<HTMLSpanElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const chip = useRef<HTMLButtonElement>(null);
  const burger = useRef<HTMLButtonElement>(null);
  const searchBtn = useRef<HTMLButtonElement>(null);
  const sheetId = useId();
  const [signed, setSigned] = useState(defaultSignedIn);
  const [acctOpen, setAcctOpen] = useState(false);
  const [acctFocus, setAcctFocus] = useState<'first' | 'last'>('first');
  const [sheetOpen, setSheetOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const after = useRef<'chip' | 'signin' | 'burger' | null>(null);
  const loginRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  const go = useCallback(
    (label: string) => {
      say(t('data.navbar.opening', { target: label }));
      onNavigate?.(label);
    },
    [say, t, onNavigate],
  );
  const change = (v: boolean) => {
    setSigned(v);
    onSignedInChange?.(v);
  };

  const { open, ctl } = useDisclosureNav({ root, nav, bar, panel, onLink: (l) => go(l.dataset.label ?? '') });
  // Refined and Ink: a highlight over the items; Glide: the track's highlight plus the thumb on the open menu.
  const glide = useGlide(look === 'glide' ? track : nav, gl, look === 'glide' ? undefined : '[aria-expanded="true"]');
  useEffect(() => {
    glide.current?.rest();
  }, [open, glide]);
  useIsomorphicLayoutEffect(() => {
    if (look !== 'glide' || !thumb.current || !track.current) return;
    const th = thumb.current;
    if (!open) {
      th.classList.remove(styles.on!);
      wasOpen.current = false;
      return;
    }
    placeGlide(th, open.trigger, track.current, styles.on!, !wasOpen.current);
    wasOpen.current = true;
  }, [open, look]);

  useEffect(() => {
    if (root.current) root.current.dataset.srch = String(searching);
  }, [searching, root]);
  const closeSearch = useCallback((focus: boolean) => {
    setSearching(false);
    if (focus) setTimeout(() => searchBtn.current?.focus(), 0);
  }, []);
  const { refit } = useFit(root, bar, ['', 'n1', 'n2'], (s) => {
    setFit(s);
    if (s.level === 'n2') ctl.current?.close(false);
    else setSheetOpen(false);
    setSearching(false);
  });
  useEffect(() => {
    refit();
    const f = after.current;
    after.current = null;
    if (f === 'chip') chip.current?.focus();
    else if (f === 'signin') loginRef.current?.focus();
    else if (f === 'burger') burger.current?.focus();
  }, [signed, refit]);

  // "/" opens the search while focus is inside the block.
  useEffect(() => {
    if (!ink || !root.current) return;
    const el = root.current;
    const key = (e: KeyboardEvent) => {
      const typing = (e.target as Element).matches?.('input, textarea, [contenteditable="true"]');
      if (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        setSearching(true);
      }
    };
    el.addEventListener('keydown', key);
    return () => el.removeEventListener('keydown', key);
  }, [ink, root]);

  const signIn = (focus: 'chip' | 'burger' = 'chip') => {
    after.current = focus;
    change(true);
    say(t('data.navbar.signedInAs', { name: user.name }));
  };
  const trigger = (key: string, label: string) => (
    <HorizontalTabItem key={key} look="pill" menu leftIcon={false} open={open?.key === key} className={clsx(styles.nlTab, styles.bf)} data-top data-gi data-menu={key}>
      {label}
    </HorizontalTabItem>
  );
  const triggers = (
    <>
      {trigger('products', cp.products)}
      {trigger('customers', cp.customers)}
      {trigger('integrations', cp.integrations)}
      {trigger('resources', cp.resources)}
    </>
  );
  const sales = (
    <a href="#sales" className={clsx(styles.nl, styles.bf, styles.hideN1)} data-top data-gi data-label={cp.sales} onClick={(e) => e.preventDefault()}>
      {cp.sales}
    </a>
  );

  const entries: SheetEntry[] = [
    { type: 'section', key: 'products', label: cp.products, open: true },
    { type: 'section', key: 'customers', label: cp.customers },
    { type: 'section', key: 'integrations', label: cp.integrations },
    { type: 'section', key: 'resources', label: cp.resources },
    { type: 'link', label: cp.sales },
  ];
  return (
    <>
      <div className={styles.cwrap}>
        <nav ref={bar} data-bar className={clsx(styles.bar, styles.cap, ink && styles.ink)} aria-label={t('data.navbar.main')}>
          <Brand label={t('data.navbar.homeOf', { name: content.brand.name })} onHome={() => go(content.marketing.home)} />
          <div ref={nav} className={clsx(styles.nav, styles.hideN)}>
            {look === 'glide' ? (
              <>
                <div ref={track} className={styles.tr}>
                  <span ref={gl} className={styles.gl} aria-hidden="true" />
                  <span ref={thumb} className={styles.thumb} aria-hidden="true" />
                  {triggers}
                </div>
                {sales}
              </>
            ) : (
              <>
                <span ref={gl} className={styles.gl} aria-hidden="true" />
                {triggers}
                {sales}
              </>
            )}
          </div>
          <span className={styles.sp} />
          {ink ? (
            <IconButton ref={searchBtn} size={40} shape="round" icon={iconSearch01} className={clsx(styles.nbIb, styles.nf, styles.sbtn)} aria-label={t('data.navbar.search')} aria-keyshortcuts="/" aria-expanded={searching} onClick={() => setSearching(true)} />
          ) : null}
          <div className={styles.acts}>
            {signed ? (
              <AccountChip ink={ink} person={{ ...user }} ref={chip} expanded={acctOpen} label={t('data.navbar.accountOf', { name: user.name })} onClick={() => setAcctOpen((o) => !o)} onOpenMenu={(last) => { setAcctFocus(last ? 'last' : 'first'); setAcctOpen(true); }} />
            ) : (
              <>
                <FlatButton ref={loginRef} variant={ink ? 'tertiary' : 'secondary'} intent="neutral" size="sm" pill leftIcon={false} rightIcon={false} className={clsx(styles.pill, ink ? styles.ghost : styles.sec, styles.nf, styles.hideN)} onClick={() => signIn()}>
                  {cp.login}
                </FlatButton>
                <FlatButton variant="primary" intent="ink" size="sm" pill leftIcon={false} rightIcon={false} className={clsx(styles.pill, styles.nf)} onClick={() => signIn()}>
                  {cp.start}
                </FlatButton>
              </>
            )}
          </div>
          <Hamburger ref={burger} expanded={sheetOpen} controls={sheetOpen ? sheetId : undefined} label={sheetOpen ? t('data.navbar.closeMenu') : t('data.navbar.openMenu')} onClick={() => setSheetOpen((o) => !o)} />
          {searching ? <CompactSearch bar={bar.current} icon={searchBtn.current} onClose={closeSearch} /> : null}
        </nav>
      </div>
      <NavPanel open={open} bar={bar.current} ref={panel} onGo={(label) => { go(label); ctl.current?.close(true); }} />
      <AccountMenu
        open={acctOpen}
        trigger={chip.current}
        person={{ ...user }}
        focus={acctFocus}
        onClose={(restore) => {
          setAcctOpen(false);
          if (restore) chip.current?.focus();
        }}
        onSignOut={() => {
          after.current = 'signin';
          change(false);
          say(t('data.navbar.signedOut'));
        }}
      />
      <NavSheet
        open={sheetOpen && fit.level === 'n2'}
        sheetId={sheetId}
        entries={entries}
        cta={
          signed ? null : (
            <FlatButton variant="secondary" intent="neutral" size="sm" pill leftIcon={false} rightIcon={false} className={clsx(styles.pill, styles.sec, styles.nf)} data-in>
              {cp.login}
            </FlatButton>
          )
        }
        onClose={(restore) => {
          setSheetOpen(false);
          if (restore) burger.current?.focus();
        }}
        onGo={go}
        onClick={(e) => {
          if ((e.target as Element).closest('[data-in]')) {
            setSheetOpen(false);
            signIn('chip');
          }
        }}
      />
      <PageGhost />
    </>
  );
}
