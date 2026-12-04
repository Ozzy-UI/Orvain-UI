import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { useWait } from './hooks';
import { CodeStep } from './CodeStep';
import { PhoneField, type PhoneFieldHandle } from './PhoneField';
import { useAlive, useShell, useT } from './shell';
import type { AuthPhone } from './useAuthPhone';

export interface PhoneCodeFieldProps {
  phone: AuthPhone;
  step: 'phone' | 'code';
  onStep: (s: 'phone' | 'code') => void;
  /** An ink button inside the number box that sends the code; none when the code is asked for elsewhere. */
  sendLabel?: string | undefined;
  hint?: string | undefined;
  onOk: () => void;
  onEnter?: () => void;
}

export interface PhoneCodeFieldHandle {
  focus: () => void;
}

/** The phone field that turns into the code: Send code inside the box, then the cells in its place. */
export const PhoneCodeField = forwardRef<PhoneCodeFieldHandle, PhoneCodeFieldProps>(function PhoneCodeField({ phone, step, onStep, sendLabel, hint, onOk, onEnter }, ref) {
  const t = useT();
  const { alarm } = useShell();
  const wait = useWait();
  const alive = useAlive();
  const input = useRef<PhoneFieldHandle>(null);
  useImperativeHandle(ref, () => ({ focus: () => input.current?.focus() }));
  const [busy, setBusy] = useState(false);
  const was = useRef(step);
  useEffect(() => {
    if (was.current === 'code' && step === 'phone') input.current?.focus();
    was.current = step;
  }, [step]);
  if (step === 'code') return <CodeStep num={phone.num} onBack={() => onStep('phone')} onOk={onOk} />;
  const send = async () => {
    const m = phone.check(true);
    if (m) {
      input.current?.focus();
      alarm(m);
      return;
    }
    setBusy(true);
    await wait(900);
    if (!alive.current) return;
    setBusy(false);
    onStep('code');
  };
  return <PhoneField ref={input} phone={phone} hint={hint} onEnter={onEnter} verifyLabel={sendLabel} verifyBusy={busy} verifyBusyLabel={t('data.signIn.sending')} onVerify={() => void send()} />;
});
