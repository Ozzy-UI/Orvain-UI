import type { SheetEntry } from './NavSheet';
import { FlatButton } from '../../../FlatButton';
import { useNavbarEnv } from './context';
import { useDisclosureNav, useFit, useGlide } from './hooks';
import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';
import { clsx } from 'clsx';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { HorizontalTabItem } from '../../../HorizontalTabItem';
import { AccountChip } from './AccountChip';
import { AccountMenu } from './AccountMenu';
import { Brand } from './Brand';
import { Hamburger } from './Hamburger';
import { NavPanel } from './NavPanel';
import { NavSheet } from './NavSheet';
import { PageGhost } from './PageGhost';
import { Signup } from './Signup';

export type MarketingLook = 'refined' | 'glide' | 'ink';

export interface MarketingBarProps {
  look: MarketingLook;
  defaultSignedIn?: boolean | undefined;
  onNavigate?: ((label: string) => void) | undefined;
  onSignedInChange?: ((signedIn: boolean) => void) | undefined;
}

/**
 * The marketing bar in its three looks: Refined (white bar, the shared panels), Glide
 * (the same bar; the morphing panel is the shared system) and Ink (a dark capsule
 * whose Sign up grows into the email field and then into you).
 */
export function MarketingBar({ look, defaultSignedIn = false, onNavigate, onSignedInChange }: MarketingBarProps) {
  const { content, t, say, root, setFit, fit } = useNavbarEnv();
  const ink = look === 'ink';
  const mk = content.marketing;
  const user = content.user;
  const bar = useRef<HTMLElement>(null);
  const nav = useRef<HTMLDivElement>(null);
  const gl = useRef<HTMLSpanElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const chip = useRef<HTMLButtonElement>(null);
  const signup = useRef<HTMLButtonElement>(null);
  const burger = useRef<HTMLButtonElement>(null);
  const sheetChip = useRef<HTMLButtonElement | null>(null);
  const sheetId = useId();
  const [signed, setSigned] = useState(defaultSignedIn);
  const [fresh, setFresh] = useState(false);
  const [current, setCurrent] = useState(mk.home);
  const [acctOpen, setAcctOpen] = useState<'bar' | 'sheet' | null>(null);
  const [acctFocus, setAcctFocus] = useState<'first' | 'last'>('first');
  const [sheetOpen, setSheetOpen] = useState(false);
  const after = useRef<'chip' | 'signup' | 'burger' | null>(null);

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

  const { open, ctl } = useDisclosureNav({
    root,
    nav,
    bar,
    panel,
    onLink: (l) => {
      setCurrent(l.dataset.label ?? '');
      go(l.dataset.label ?? '');
    },
  });
  const glide = useGlide(nav, gl, '[aria-expanded="true"]');
  useEffect(() => {
    glide.current?.rest();
  }, [open, glide]);
  const { refit } = useFit(root, bar, ['', 'n1', 'w2', 'n2'], (s) => {
    setFit(s);
    ctl.current?.close(false);
    if (s.level !== 'n2') setSheetOpen(false);
  });

  // After the bar changes between signed out and in, focus lands where the person acted.
  useEffect(() => {
    refit();
    const f = after.current;
    after.current = null;
    if (f === 'chip') chip.current?.focus();
    else if (f === 'signup') signup.current?.focus();
    else if (f === 'burger') burger.current?.focus();
  }, [signed, refit]);

  const signIn = (focus: 'chip' | 'burger' | null = 'chip') => {
    after.current = focus;
    change(true);
    say(t('data.navbar.signedInAs', { name: user.name }));
  };
  const signOut = () => {
    after.current = 'signup';
    change(false);
    setFresh(false);
    say(t('data.navbar.signedOut'));
  };
  const trigger = (key: string, label: string) => (
    <HorizontalTabItem key={key} look="pill" menu leftIcon={false} open={open?.key === key} className={clsx(styles.nlTab, styles.bf)} data-top data-gi data-menu={key}>
      {label}
    </HorizontalTabItem>
  );

  const entries: SheetEntry[] = [
    { type: 'link', label: mk.home },
    { type: 'section', key: 'products', label: mk.products, open: true },
    { type: 'section', key: 'resources', label: mk.resources },
    { type: 'section', key: 'pricing', label: mk.pricing },
  ];
  const cta = signed ? (
    ink ? null : (
      <AccountChip showName block sub={user.email} person={{ ...user }} ref={sheetChip} expanded={acctOpen === 'sheet'} label={t('data.navbar.accountOf', { name: user.name })} onClick={() => setAcctOpen(acctOpen === 'sheet' ? null : 'sheet')} onOpenMenu={(last) => { setAcctFocus(last ? 'last' : 'first'); setAcctOpen('sheet'); }} />
    )
  ) : (
    <>
      <FlatButton variant="secondary" intent="neutral" size="sm" pill leftIcon={false} rightIcon={false} className={clsx(styles.pill, styles.sec, styles.nf)} data-in>
        {mk.login}
      </FlatButton>
      {ink ? null : (
        <FlatButton variant="primary" intent="ink" size="sm" pill leftIcon={false} rightIcon={false} className={clsx(styles.pill, styles.nf)} data-in>
          {mk.signup}
        </FlatButton>
      )}
    </>
  );

  return (
    <>
      <nav ref={bar} data-bar className={clsx(styles.bar, ink && styles.cap, ink && styles.ink)} aria-label={t('data.navbar.primary')}>
        <Brand label={t('data.navbar.homeOf', { name: content.brand.name })} onHome={() => go(mk.home)} />
        <span className={clsx(styles.sp, styles.hideN)} />
        <div ref={nav} className={clsx(styles.nav, styles.hideN)}>
          <span ref={gl} className={styles.gl} aria-hidden="true" />
          <a href="#home" className={clsx(styles.nl, styles.bf)} data-top data-gi data-label={mk.home} aria-current={current === mk.home ? 'page' : undefined} onClick={(e) => e.preventDefault()}>
            {mk.home}
          </a>
          {trigger('products', mk.products)}
          {trigger('resources', mk.resources)}
          {trigger('pricing', mk.pricing)}
        </div>
        <span className={styles.sp} />
        <div className={clsx(styles.acts, !ink && styles.hideN)}>
          {signed ? (
            <>
              <AccountChip
                ink={ink}
                person={{ ...user }}
                ref={chip}
                expanded={acctOpen === 'bar'}
                label={t('data.navbar.accountOf', { name: user.name })}
                fresh={ink && fresh}
                onClick={() => setAcctOpen(acctOpen === 'bar' ? null : 'bar')}
                onOpenMenu={(last) => { setAcctFocus(last ? 'last' : 'first'); setAcctOpen('bar'); }}
              />
            </>
          ) : ink ? (
            <>
              <FlatButton variant="tertiary" intent="neutral" size="sm" pill leftIcon={false} rightIcon={false} className={clsx(styles.pill, styles.ghost, styles.nf, styles.hideN1, styles.lgIn)} onClick={() => signIn()}>
                {mk.login}
              </FlatButton>
              <Signup ref={signup}
                onDone={() => {
                  setFresh(true);
                  after.current = 'chip';
                  change(true);
                  say(t('data.navbar.accountCreated', { name: user.name }));
                }}
              />
            </>
          ) : (
            <>
              <FlatButton variant="tertiary" intent="neutral" size="sm" pill leftIcon={false} rightIcon={false} className={clsx(styles.pill, styles.ghost, styles.nf, styles.hideN1)} onClick={() => signIn()}>
                {mk.login}
              </FlatButton>
              <FlatButton ref={signup} variant="primary" intent="ink" size="sm" pill leftIcon={false} rightIcon={false} className={clsx(styles.pill, styles.nf)} onClick={() => signIn()}>
                {mk.signup}
              </FlatButton>
            </>
          )}
        </div>
        <Hamburger ref={burger} expanded={sheetOpen} controls={sheetOpen ? sheetId : undefined} label={sheetOpen ? t('data.navbar.closeMenu') : t('data.navbar.openMenu')} onClick={() => setSheetOpen((o) => !o)} />
      </nav>
      <NavPanel open={open} bar={bar.current} ref={panel} onGo={(label) => { go(label); ctl.current?.close(true); }} />
      <AccountMenu
        open={acctOpen !== null}
        trigger={acctOpen === 'sheet' ? sheetChip.current : chip.current}
        person={{ ...user }}
        focus={acctFocus}
        onClose={(restore) => {
          const from = acctOpen;
          setAcctOpen(null);
          if (restore) (from === 'sheet' ? sheetChip.current : chip.current)?.focus();
        }}
        onSignOut={() => {
          setSheetOpen(false);
          signOut();
        }}
      />
      <NavSheet
        open={sheetOpen && fit.level === 'n2'}
        sheetId={sheetId}
        entries={entries}
        cta={cta}
        onClose={(restore) => {
          setSheetOpen(false);
          if (restore) burger.current?.focus();
        }}
        onGo={go}
        onClick={(e) => {
          if ((e.target as Element).closest('[data-in]')) {
            setSheetOpen(false);
            signIn(ink ? 'chip' : 'burger');
          }
        }}
      />
      <PageGhost double />
    </>
  );
}
