import { forwardRef, useImperativeHandle, useRef, type ReactNode } from 'react';
import { FlatButton } from '../../../FlatButton';
import { styles } from './shell';

export interface AuthButtonHandle {
  focus: () => void;
}
export interface AuthButtonProps {
  children: ReactNode;
  busy?: boolean;
  busyLabel?: string | undefined;
  secondary?: boolean;
  type?: 'submit' | 'button';
  onClick?: () => void;
}

/** The card's button: a 44px rounded rect that stays focusable while busy (aria-busy), with a spinner and the busy label. */
export const AuthButton = forwardRef<AuthButtonHandle, AuthButtonProps>(function AuthButton({ children, busy = false, busyLabel, secondary = false, type = 'button', onClick }, ref) {
  const el = useRef<HTMLButtonElement>(null);
  useImperativeHandle(ref, () => ({ focus: () => el.current?.focus() }));
  return (
    <FlatButton ref={el} type={type} variant={secondary ? 'soft' : 'primary'} intent="neutral" size="44" leftIcon={false} rightIcon={false} loading={busy} className={styles.authBtn} onClick={() => onClick?.()}>
      {busy ? busyLabel : children}
    </FlatButton>
  );
});
