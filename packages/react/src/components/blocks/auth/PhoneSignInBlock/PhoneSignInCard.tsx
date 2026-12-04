import { useEffect, useRef, useState } from 'react';
import { AUTH_DEFAULT_COUNTRY } from '@orvain/utils';
import { AuthCard } from '../SignInParts/AuthCard';
import { useAlive, useShell, useT } from '../SignInParts/shell';
import { styles } from '../SignInParts/shell';
import { AuthAlert } from '../SignInParts/AuthAlert';
import { AuthButton } from '../SignInParts/AuthButton';
import { AuthHead } from '../SignInParts/AuthHead';
import { DoneCard } from '../SignInParts/DoneCard';
import { Legal } from '../SignInParts/Legal';
import { OrLine } from '../SignInParts/OrLine';
import { Providers } from '../SignInParts/Providers';
import { useProviderName, type ProviderKey } from '../SignInParts/glyphs';
import { PasswordField } from '../SignInParts/PasswordField';
import { useAuthPhone } from '../SignInParts/useAuthPhone';
import { PhoneCodeField } from '../SignInParts/PhoneCodeField';
import { Link } from '../../../Link';
import { useWait } from '../SignInParts/hooks';

export interface PhoneSignInCardProps {
  /** The person who signs in: the success state names them. */
  name?: string;
  /** Their email: the success state shows it for Google and Apple. */
  email?: string;
  defaultCountry?: string;
  onSignedIn?: ((how: string) => void) | undefined;
  focusFirst?: boolean;
  onAgain: () => void;
}

type Slot = { kind: 'reset' } | { kind: 'mismatch' } | null;

export function PhoneSignInCard({ name = 'Priya Raman', email = 'priya@orvain.dev', defaultCountry = AUTH_DEFAULT_COUNTRY, onSignedIn, focusFirst, onAgain }: PhoneSignInCardProps) {
  const t = useT();
  const { say, alarm } = useShell();
  const wait = useWait();
  const alive = useAlive();
  const nameOf = useProviderName();
  const ph = useAuthPhone(defaultCountry);
  const [step, setStep] = useState<'phone' | 'code'>('phone');
  const [pw, setPw] = useState('');
  const [pwErr, setPwErr] = useState('');
  const [slot, setSlot] = useState<Slot>(null);
  const [busy, setBusy] = useState(false);
  const [pv, setPv] = useState<string | null>(null);
  const [won, setWon] = useState<string | null>(null);
  const pwInput = useRef<HTMLInputElement>(null);
  const card = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (focusFirst) card.current?.querySelector('input')?.focus();
    // only when the card was started over
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const focusPhone = () => card.current?.querySelector<HTMLInputElement>('input[type="tel"]')?.focus();
  const win = (how: string) => {
    setWon(how);
    onSignedIn?.(how);
  };
  const forgot = () => {
    const m = ph.check(true);
    if (m) {
      focusPhone();
      alarm(t('data.signIn.resetNeedLive'));
      ph.setError(t('data.signIn.resetNeedField'));
      return;
    }
    setSlot({ kind: 'reset' });
    say(`${t('data.signIn.resetTitle')} ${t('data.signIn.resetBody', { num: ph.num })}`);
  };
  const submit = async () => {
    if (busy) return;
    const m = ph.check(true);
    const w = pw ? '' : t('data.signIn.enterPassword');
    setPwErr(w);
    if (m || w) {
      if (m) focusPhone();
      else pwInput.current?.focus();
      alarm(t('data.signIn.checkFields'));
      return;
    }
    setBusy(true);
    await wait(900);
    if (!alive.current) return;
    setBusy(false);
    if (pw.toLowerCase() === 'password') {
      setSlot({ kind: 'mismatch' });
      pwInput.current?.focus();
      pwInput.current?.select();
      alarm(t('data.signIn.mismatchTitle'));
      return;
    }
    win('phone');
  };
  const provider = async (k: ProviderKey) => {
    setPv(k);
    say(k === 'passkey' ? t('data.signIn.liveWaitPasskey') : t('data.signIn.liveOpening', { name: nameOf(k) }));
    await wait(1400);
    if (!alive.current) return;
    setPv(null);
    win(k);
  };
  if (won)
    return (
      <AuthCard swap>
        <DoneCard title={t('data.signIn.doneTitle')} body={won === 'phone' ? t('data.signIn.doneBody') : t('data.signIn.doneVia', { name: nameOf(won) })} who={{ name, sub: won === 'phone' ? ph.num : email }} onAgain={onAgain} />
      </AuthCard>
    );
  return (
    <AuthCard formLabel={t('data.signIn.signInTitle')} onSubmit={() => void submit()}>
      <div ref={card} style={{ display: 'contents' }}>
        <AuthHead title={t('data.signIn.signInTitle')} sub={t('data.signIn.signInSub')} center />
        <div className={styles.fs}>
          <PhoneCodeField phone={ph} step={step} onStep={setStep} onOk={() => win('phone')} onEnter={() => pwInput.current?.focus()} />
          <PasswordField label={t('data.signIn.password')} placeholder={t('data.signIn.passwordPh')} completion="current-password" value={pw} onInput={(v) => { setPw(v); setSlot(null); if (pwErr && v) setPwErr(''); }} error={pwErr} forgot onForgot={forgot} onEnter={() => void submit()} ref={pwInput} />
        </div>
        <div className={styles.slot}>
          {slot?.kind === 'reset' ? (
            <AuthAlert tone="info" title={t('data.signIn.resetTitle')}>
              {t('data.signIn.resetBody', { num: ph.num })}
            </AuthAlert>
          ) : null}
          {slot?.kind === 'mismatch' ? (
            <AuthAlert
              tone="error"
              title={t('data.signIn.mismatchTitle')}
              actions={
                <Link size={12} className={styles.lnk} onClick={() => { setSlot(null); setStep('code'); }}>
                  {t('data.signIn.textCode')}
                </Link>
              }
            >
              {t('data.signIn.mismatchBody')}
            </AuthAlert>
          ) : null}
        </div>
        <AuthButton type="submit" busy={busy} busyLabel={t('data.signIn.signingIn')}>
          {t('data.signIn.signIn')}
        </AuthButton>
        <OrLine />
        <Providers busy={pv} onPick={(k) => void provider(k)} />
        <p className={styles.alt}>
          {t('data.signIn.newHere')}{' '}
          <Link size={12} className={styles.lnk} onClick={() => say(t('data.signIn.wouldOpenSignUp'))}>
            {t('data.signIn.createAccountLink')}
          </Link>
        </p>
        <Legal />
      </div>
    </AuthCard>
  );
}
