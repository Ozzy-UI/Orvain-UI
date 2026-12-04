import { useState } from 'react';
import { AUTH_DEFAULT_COUNTRY, authCountry, authDial, authDigits, authFromPaste, authGroup, authInName, authListWords, authMissingRules, authMask, authNeed, authSample } from '@orvain/utils';
import { useShell, useT } from './shell';

/** The phone number being typed: the country, the digits, and the error the field shows. */
export function useAuthPhone(initialCountry: string = AUTH_DEFAULT_COUNTRY) {
  const t = useT();
  const { say } = useShell();
  const [country, setCountryCode] = useState(initialCountry);
  const [digits, setDigits] = useState('');
  const [error, setError] = useState('');
  const [moved, setMoved] = useState(0);
  const k = authCountry(country);
  const valid = digits.length === authNeed(k);
  /** Checks the number and shows what is wrong; returns that message, or '' when the number is fine (an empty one only counts on press). */
  const check = (strict: boolean): string => {
    const n = authNeed(k);
    let m = '';
    if (!digits.length) {
      if (strict) m = t('data.signIn.phoneMissing');
    } else if (digits.length < n) m = t('data.signIn.phoneDigits', { where: authInName(k, t('data.signIn.the')), n, dial: authDial(k) });
    if (m) setError(m);
    return m;
  };
  return {
    country,
    digits,
    k,
    error,
    moved,
    valid,
    check,
    num: `${authDial(k)} ${authGroup(digits, k.groups)}`,
    mask: authMask(k, digits),
    setError,
    clearError: () => setError(''),
    setCountry: (code: string) => {
      const next = authCountry(code);
      setCountryCode(code);
      setDigits((d) => d.slice(0, authNeed(next)));
      setError('');
      setMoved((m) => m + 1);
      say(`${next.name} ${authDial(next)}`);
    },
    fill: (c: string, d: string) => {
      setCountryCode(c);
      setDigits(d);
    },
    fillSample: () => setDigits(authSample(k)),
    /** Raw text typed or pasted into the number box. */
    edit: (raw: string) => {
      const pasted = authFromPaste(raw);
      if (pasted) {
        setCountryCode(pasted.country.code);
        setDigits(pasted.digits);
        setMoved((m) => m + 1);
        say(`${pasted.country.name} ${authDial(pasted.country)}`);
        setError('');
        return;
      }
      const d = authDigits(raw, k);
      setDigits(d);
      if (error && (d.length === authNeed(k) || !d)) setError('');
    },
  };
}

export type AuthPhone = ReturnType<typeof useAuthPhone>;

/** The error under a password that is not strong enough: "Add more characters and a symbol.", or "Create a password." when empty. */
export function usePasswordMessage() {
  const t = useT();
  return (v: string) =>
    v
      ? t('data.signIn.addMissing', {
          list: authListWords(
            authMissingRules(v).map((k) => t(`data.signIn.want${k === 'len' ? 'Len' : k === 'up' ? 'Up' : k === 'num' ? 'Num' : 'Sym'}`)),
            t('data.signIn.and'),
          ),
        })
      : t('data.signIn.createPasswordErr');
}
