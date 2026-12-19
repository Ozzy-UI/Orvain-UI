import { FlatButton } from '../../../FlatButton';
import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';
import { clsx } from 'clsx';
import { forwardRef, useImperativeHandle, useRef } from 'react';

export interface AuthButtonsProps {
  login: string;
  /** The primary button's label; left out, only Log in shows. */
  signup?: string | undefined;
  /** How Log in is drawn: a quiet ghost on the bars, a secondary button in the phone sheet and the compact bar. */
  loginLook?: 'ghost' | 'secondary' | undefined;
  /** Extra classes on Log in (where it hides as the bar collapses). */
  loginClass?: string | undefined;
  onLogin?: (() => void) | undefined;
  onSignup?: (() => void) | undefined;
  /** In the phone sheet: both buttons carry `data-in`, so the sheet reads a press on them as signing in. */
  sheet?: boolean | undefined;
}

/** The two buttons, for moving focus back to them (the same handle the Vue part exposes). */
export interface AuthButtonsHandle {
  login: HTMLButtonElement | null;
  signup: HTMLButtonElement | null;
}

/** The Log in / Sign up pair of the marketing and compact bars and their phone sheets. */
export const AuthButtons = forwardRef<AuthButtonsHandle, AuthButtonsProps>(function AuthButtons({ login, signup, loginLook = 'ghost', loginClass, onLogin, onSignup, sheet }, ref) {
  const loginRef = useRef<HTMLButtonElement>(null);
  const signupRef = useRef<HTMLButtonElement>(null);
  useImperativeHandle(ref, () => ({
    get login() { return loginRef.current; },
    get signup() { return signupRef.current; },
  }), []);
  const mark = sheet ? { 'data-in': '' } : undefined;
  return (
    <>
      <FlatButton
        ref={loginRef}
        variant={loginLook === 'ghost' ? 'tertiary' : 'secondary'}
        intent="neutral"
        size="sm"
        pill
        leftIcon={false}
        rightIcon={false}
        className={clsx(styles.pill, loginLook === 'ghost' ? styles.ghost : styles.sec, styles.nf, loginClass)}
        onClick={onLogin}
        {...mark}
      >
        {login}
      </FlatButton>
      {signup ? (
        <FlatButton ref={signupRef} variant="primary" intent="ink" size="sm" pill leftIcon={false} rightIcon={false} className={clsx(styles.pill, styles.nf)} onClick={onSignup} {...mark}>
          {signup}
        </FlatButton>
      ) : null}
    </>
  );
});
