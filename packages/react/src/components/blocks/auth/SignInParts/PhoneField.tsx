import { forwardRef, useId, useImperativeHandle, useRef, useState } from 'react';
import { clsx } from 'clsx';
import { authDial, authDigits, authGroup } from '@orvain/utils';
import { useIsomorphicLayoutEffect } from '../../../../internal/useIsomorphicLayoutEffect';
import { ListTip } from '../../lists/ListParts/ListTip';
import { AuthField } from './AuthField';
import { CountryFlag } from './CountryFlag';
import { CountryPop } from './CountryPop';
import { useT, styles } from './shell';
import { Input } from '../../../Input';
import { InputGroup } from '../../../InputGroup';
import { FieldTrigger } from '../../../FieldTrigger';
import { FlatButton } from '../../../FlatButton';
import { Spinner } from '../../../Spinner';
import type { AuthPhone } from './useAuthPhone';

export interface PhoneFieldHandle {
  focus: () => void;
}
export interface PhoneFieldProps {
  phone: AuthPhone;
  label?: string | undefined;
  hint?: string | undefined;
  /** An ink button inside the number box that sends the code (its label); none without it. */
  verifyLabel?: string | undefined;
  verifyBusy?: boolean;
  verifyBusyLabel?: string | undefined;
  onEnter?: (() => void) | undefined;
  onVerify?: (() => void) | undefined;
}

/** The phone field: an InputGroup of the code trigger (flag, dial code, chevron) and the number Input; the trigger opens the country card. */
export const PhoneField = forwardRef<PhoneFieldHandle, PhoneFieldProps>(function PhoneField({ phone, label, hint, verifyLabel, verifyBusy = false, verifyBusyLabel, onEnter, onVerify }, ref) {
  const t = useT();
  const id = useId();
  const seg = useRef<HTMLButtonElement>(null);
  const weld = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const caret = useRef<number | null>(null);
  const [open, setOpen] = useState(false);
  useImperativeHandle(ref, () => ({ focus: () => input.current?.focus() }));
  const k = phone.k;
  const shown = authGroup(phone.digits, k.groups);
  useIsomorphicLayoutEffect(() => {
    const el = input.current;
    if (el && caret.current !== null) {
      try {
        el.setSelectionRange(caret.current, caret.current);
      } catch {
        /* a type without selection */
      }
      caret.current = null;
    }
  });
  const listId = `${id}-list`;
  return (
    <AuthField id={id} label={label ?? t('data.signIn.phoneNumber')} hint={hint} tone={phone.error ? 'err' : undefined} foot={phone.error}>
      <div ref={weld} className={styles.weld}>
        <InputGroup aria-label={label ?? t('data.signIn.phoneNumber')}>
          <ListTip label={t('data.signIn.countryCode')}>
            <FieldTrigger
              ref={seg}
              size={44}
              haspopup="dialog"
              expanded={open}
              leadingIcon={
                <span key={`${k.code}-${phone.moved}`} className={clsx(styles.flagBox, phone.moved > 0 && styles.flagIn)}>
                  <CountryFlag country={k} />
                </span>
              }
              value={authDial(k)}
              aria-label={t('data.signIn.countryCodeValue', { name: k.name, dial: authDial(k) })}
              onClick={() => setOpen((o) => !o)}
              onKeyDown={(e) => {
                if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
                  e.preventDefault();
                  setOpen(true);
                }
              }}
            />
          </ListTip>
          <Input
            size={44}
            state={phone.error ? 'error' : 'default'}
            endAdornment={
              verifyLabel ? (
                <FlatButton
                  size="xs"
                  className={styles.fieldBtn}
                  variant="primary"
                  intent="neutral"
                  leftIcon={verifyBusy}
                  swapLeftIcon={verifyBusy ? <Spinner type="ring" size={16} tone="inherit" {...(verifyBusyLabel ? { label: verifyBusyLabel } : {})} /> : null}
                  rightIcon={false}
                  aria-busy={verifyBusy || undefined}
                  onClick={verifyBusy ? undefined : onVerify}
                >
                  {verifyBusy ? verifyBusyLabel : verifyLabel}
                </FlatButton>
              ) : null
            }
            ref={input}
            id={`${id}-i`}
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            placeholder={k.example}
            aria-required="true"
            aria-invalid={phone.error ? true : undefined}
            aria-describedby={`${hint ? `${id}-h ` : ''}${id}-f`}
            value={shown}
            onChange={(e) => {
              const pos = e.target.selectionStart ?? e.target.value.length;
              const before = e.target.value.slice(0, pos).replace(/\D/g, '').length;
              let c = 0;
              let p = 0;
              const nextText = authGroup(authDigits(e.target.value, k), k.groups);
              while (p < nextText.length && c < before) {
                if (/\d/.test(nextText[p]!)) c += 1;
                p += 1;
              }
              caret.current = p;
              phone.edit(e.target.value);
            }}
            onBlur={(e) => {
              if (e.relatedTarget && weld.current?.parentElement?.contains(e.relatedTarget as Node)) return;
              if (!phone.error) phone.check(false);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                if (verifyLabel) onVerify?.();
                else onEnter?.();
              }
            }}
          />
        </InputGroup>
      </div>
      {open ? (
        <CountryPop
          selected={phone.country}
          trigger={seg.current}
          anchor={weld.current}
          listId={listId}
          onPick={(code) => {
            phone.setCountry(code);
            setTimeout(() => input.current?.focus(), 0);
          }}
          onClose={() => setOpen(false)}
        />
      ) : null}
    </AuthField>
  );
});
