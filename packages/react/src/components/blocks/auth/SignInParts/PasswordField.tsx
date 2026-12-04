import { forwardRef, useId, useImperativeHandle, useRef, useState } from 'react';
import { AUTH_RULES, authTier } from '@orvain/utils';
import { Link } from '../../../Link';
import { styles, useShell, useT } from './shell';
import { AuthField } from './AuthField';
import { PasswordField as PasswordInput } from '../../../PasswordField';
import { PasswordStrength, type PasswordStrengthScore } from '../../../PasswordStrength';

export interface PasswordFieldHandle {
  focus: () => void;
  select: () => void;
}
export interface PasswordFieldProps {
  label: string;
  value: string;
  placeholder: string;
  completion: 'current-password' | 'new-password';
  error?: string | undefined;
  /** Show the Forgot password? link on the label row. */
  forgot?: boolean;
  /** Show the strength bar and the four rules under the box. */
  rules?: boolean;
  onInput?: (v: string) => void;
  onForgot?: () => void;
  onEnter?: () => void;
}

/** A password with a reveal, a Caps Lock hint, an optional link on the label row and, for a new password, the strength bar and the four rules. */
export const PasswordField = forwardRef<PasswordFieldHandle, PasswordFieldProps>(function PasswordField({ label, value, placeholder, completion, error, forgot = false, rules = false, onInput, onForgot, onEnter }, ref) {
  const t = useT();
  const { say } = useShell();
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [shown, setShown] = useState(false);
  const [caps, setCaps] = useState(false);
  useImperativeHandle(ref, () => ({ focus: () => input.current?.focus(), select: () => input.current?.select() }));
  const caret = (e: { getModifierState?: (k: string) => boolean }) => setCaps(Boolean(e.getModifierState?.('CapsLock')));
  const tone = error ? 'err' : caps ? 'warn' : undefined;
  const tier = authTier(value) as PasswordStrengthScore;
  const ruleKey = { len: 'Len', up: 'Up', num: 'Num', sym: 'Sym' } as const;
  return (
    <AuthField
      id={id}
      label={label}
      tone={tone}
      foot={error || (caps ? t('data.signIn.capsOn') : null)}
      end={
        forgot ? (
          <Link size={13} tone="muted" className={styles.lnkEnd} onClick={onForgot}>
            {t('data.signIn.forgot')}
          </Link>
        ) : null
      }
    >
      <PasswordInput
        size={44}
        state={error ? 'error' : 'default'}
        ref={input}
        id={`${id}-i`}
        revealed={shown}
        onRevealedChange={(v) => {
          setShown(v);
          say(t(v ? 'data.signIn.shownLive' : 'data.signIn.hiddenLive'));
        }}
        toggleLabel={t('data.signIn.showPassword')}
        autoComplete={completion}
        placeholder={placeholder}
        aria-required="true"
        aria-invalid={error ? true : undefined}
        aria-describedby={rules ? `${id}-f ${id}-r` : `${id}-f`}
        value={value}
        onChange={(e) => onInput?.(e.target.value)}
        onKeyDown={(e) => {
          caret(e.nativeEvent);
          if (e.key === 'Enter' && onEnter) {
            e.preventDefault();
            onEnter();
          }
        }}
        onKeyUp={(e) => caret(e.nativeEvent)}
        onBlur={() => setCaps(false)}
      />
      {rules ? (
        <PasswordStrength
          id={`${id}-r`}
          className={styles.str}
          header=""
          score={tier}
          columns={2}
          textSize="md"
          value={value}
          rules={AUTH_RULES.map((r) => ({ id: r.key, label: t(`data.signIn.rule${ruleKey[r.key]}`), test: r.test }))}
          invalid={Boolean(error)}
          listLabel={t('data.signIn.requirements')}
          metText={t('data.signIn.ruleMet')}
          notMetText={t('data.signIn.ruleNotMet')}
        />
      ) : null}
    </AuthField>
  );
});
