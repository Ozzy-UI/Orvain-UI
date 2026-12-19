import { BareInput } from '../../../BareInput';
import { useIsomorphicLayoutEffect } from '../../../../internal/useIsomorphicLayoutEffect';
import { floatingClass, useFloating } from '../../../../internal/useFloating';
import { useNavbarEnv } from './context';
import { NAV_MS, usePrefersReducedMotion } from './hooks';
import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';
import { EMAIL_PATTERN, cssRect, focusQuietly } from '@orvain/utils';
import { clsx } from 'clsx';
import { forwardRef, useEffect, useId, useImperativeHandle, useRef, useState } from 'react';
import { Ic } from './Ic';
import { FlatButton } from '../../../FlatButton';
import { IconButton } from '../../../IconButton';
import { iconCancel01 } from '@orvain/icons';
import { VisuallyHidden } from '../../../VisuallyHidden';

/** Sign up as a pill that grows into an email field, then becomes you. */
export interface SignupProps {
  /** The account was created. */
  onDone: () => void;
}

export const Signup = forwardRef<HTMLButtonElement, SignupProps>(function Signup({ onDone }, ref) {
  const { content, t, say, root } = useNavbarEnv();
  const rm = usePrefersReducedMotion();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [bad, setBad] = useState(0);
  const [err, setErr] = useState('');
  const [value, setValue] = useState('');
  const [w0, setW0] = useState(96);
  const [width, setWidth] = useState(96);
  const slot = useRef<HTMLDivElement>(null);
  const su = useRef<HTMLDivElement>(null);
  const go = useRef<HTMLButtonElement>(null);
  const bubble = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => go.current as HTMLButtonElement);
  const input = useRef<HTMLInputElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const errId = useId();
  const inputId = useId();
  const mk = content.marketing;
  // The error bubble hangs 10px under the pill, 8px in from its right edge.
  useFloating({ open: !!err, anchor: su, floating: bubble, side: 'bottom', align: 'end', offset: 10, crossOffset: -8, flip: false, padding: 0 });
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  useEffect(() => {
    const e = su.current;
    if (!bad || !e) return;
    e.classList.remove(...styles.bad!.split(" "));
    void e.offsetWidth;
    e.classList.add(...styles.bad!.split(" "));
  }, [bad]);
  useIsomorphicLayoutEffect(() => {
    if (!open && go.current) {
      const w = go.current.offsetWidth;
      setW0(w);
      setWidth(w);
    }
  }, [open, mk.signup, go]);

  const sigining = (on: boolean) => {
    if (root.current) root.current.dataset.sigining = String(on);
  };
  const closeF = (focus: boolean) => {
    setOpen(false);
    setBusy(false);
    setBad(0);
    setErr('');
    setValue('');
    setWidth(w0);
    sigining(false);
    if (root.current) root.current.dataset.hideBrand = 'false';
    if (focus) go.current?.focus();
  };
  const openF = () => {
    const rootEl = root.current;
    const bar = su.current?.closest<HTMLElement>('[data-bar]');
    const brand = bar?.querySelector<HTMLElement>('[data-brand]');
    if (!rootEl || !bar || !brand || !su.current) return;
    const sr = cssRect(su.current);
    const barR = cssRect(bar);
    const narrow = rootEl.dataset.fit === 'n2';
    const leftBound = narrow ? barR.left + 10 : cssRect(brand).right + 16;
    setOpen(true);
    setWidth(Math.max(w0, sr.right - leftBound));
    sigining(true);
    if (narrow) rootEl.dataset.hideBrand = 'true';
    timers.current.push(setTimeout(() => focusQuietly(input.current, { preventScroll: true }), rm ? 0 : NAV_MS.signupFocus));
    say(t('data.navbar.signupPrompt'));
  };
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const v = value.trim();
    if (!EMAIL_PATTERN.test(v)) {
      const m = v ? t('data.navbar.emailMissing') : t('data.navbar.emailEmpty');
      setErr(m);
      setBad((b) => b + 1);
      say(m);
      input.current?.focus();
      return;
    }
    setBusy(true);
    timers.current.push(
      setTimeout(() => {
        closeF(false);
        timers.current.push(setTimeout(onDone, rm ? 0 : NAV_MS.signupDone));
      }, NAV_MS.signupBusy),
    );
  };

  return (
    <div ref={slot} className={styles.slot} style={{ width: w0 }}>
      {/* Escape closes the field from anywhere inside it. */}
      {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions */}
      <div
        ref={su}
        className={clsx(styles.su, open && styles.open)}
        style={{ '--w': `${width}px`, position: 'absolute', right: 0, top: 0 } as React.CSSProperties}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && open) {
            e.preventDefault();
            closeF(true);
          }
        }}
      >
        <FlatButton ref={go} variant="tertiary" intent="neutral" size="sm" pill leftIcon={false} swapRightIcon={<Ic n="arrowR" />} className={clsx(styles.pill, styles.go, styles.nf)} onClick={openF} tabIndex={open ? -1 : undefined}>
          {mk.signup}
        </FlatButton>
        <form className={styles.fld} noValidate onSubmit={submit}>
          <Ic n="mail" className={styles.mailic} />
          <VisuallyHidden as="label" htmlFor={inputId}>
            {t('data.navbar.workEmail')}
          </VisuallyHidden>
          <BareInput size={40} inheritColor ref={input} id={inputId} type="email" autoComplete="email" placeholder={t('data.navbar.workEmail')} aria-describedby={errId} aria-invalid={err ? true : undefined} value={value} readOnly={busy} onChange={(e) => { setValue(e.target.value); if (err) setErr(''); }} />
          <IconButton size={32} shape="round" icon={iconCancel01} className={clsx(styles.cx, styles.nf)} aria-label={t('data.navbar.cancelSignup')} onClick={() => closeF(true)} />
          <FlatButton type="submit" variant="primary" intent="neutral" size="xs" pill leftIcon={false} swapRightIcon={<Ic n="arrowR" size={15} />} loading={busy} aria-label={busy ? t('data.navbar.creatingAccount') : undefined} className={clsx(styles.cont, styles.nf)}>
            {t('data.navbar.continue')}
          </FlatButton>
        </form>
      </div>
      <VisuallyHidden id={errId}>
        {err}
      </VisuallyHidden>
      {err ? (
        <div ref={bubble} className={clsx(floatingClass, styles.suErr)} aria-hidden="true">
          {err}
        </div>
      ) : null}
    </div>
  );
});
