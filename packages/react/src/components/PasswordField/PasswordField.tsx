import { forwardRef, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { iconEye, iconEyeOff } from '@orvain/icons';
import { enFormsShared } from '@orvain/utils';
import { IconBase } from '../Icon/IconBase';
import { Input, type InputProps } from '../Input';
import { FieldEdgeButton } from '../../internal/FieldEdgeButton';
import { useControllableState } from '../../internal/useControllableState';
import { useMessages } from '../../internal/useMessages';
import styles from '@orvain/styles/components/PasswordField/PasswordField.module.css';

export interface PasswordFieldProps extends Omit<
    InputProps,
    'type' | 'startSegment' | 'chips' | 'combobox' | 'expanded' | 'onExpandedChange' | 'listboxId' | 'activeDescendant' | 'format' | 'trailingIcon' | 'endText'
  > {
  /** Whether the password shows as text. Controlled; pair with `onRevealedChange`. */
  revealed?: boolean;
  /** Initial reveal state while uncontrolled. Default false (masked). */
  defaultRevealed?: boolean;
  /** Fires when the toggle shows or hides the password. */
  onRevealedChange?: (revealed: boolean) => void;
  /** Show the eye toggle. Default true. */
  showToggle?: boolean;
  /** Name of the toggle (it is a pressed button, so the name stays the same). Default `forms.shared.showPassword` ("Show password"). */
  toggleLabel?: string;
  /** Shown under the field: a `PasswordStrength` bar or checklist, or your own meter. */
  strength?: ReactNode;
}

/**
 * PasswordField — an `Input` for a password: masked text, an eye toggle that
 * shows it (a toggle button with `aria-pressed`, WAI-ARIA APG button), and a
 * slot under the field for a strength meter. Every Input prop works (label,
 * hint, size, state, footer messages); `autoComplete` defaults to
 * `current-password` (set `new-password` on a sign-up form).
 */
export const PasswordField = forwardRef<HTMLInputElement, PasswordFieldProps>(
  (
    {
      revealed: revealedProp,
      defaultRevealed = false,
      onRevealedChange,
      showToggle = true,
      toggleLabel,
      strength,
      endAdornment,
      className,
      disabled = false,
      optional = true,
      autoComplete = 'current-password',
      spellCheck = false,
      ...rest
    },
    ref,
  ) => {
    const t = useMessages(enFormsShared);
    const [revealed, setRevealed] = useControllableState<boolean>({
      value: revealedProp,
      defaultValue: defaultRevealed,
      onChange: onRevealedChange,
      name: 'PasswordField revealed',
    });
    const input = (
      <Input
        ref={ref}
        {...rest}
        optional={optional}
        className={clsx(styles.masked, strength == null && className)}
        type={revealed ? 'text' : 'password'}
        disabled={disabled}
        autoComplete={autoComplete}
        spellCheck={spellCheck}
        endAdornment={
          <>
            {showToggle && !disabled && (
              <FieldEdgeButton
                variant="inline"
                className={styles.toggle}
                aria-label={toggleLabel ?? t('forms.shared.showPassword')}
                aria-pressed={revealed}
                onClick={() => setRevealed(!revealed)}
              >
                <IconBase icon={revealed ? iconEyeOff : iconEye} size={16} />
              </FieldEdgeButton>
            )}
            {endAdornment}
          </>
        }
      />
    );
    if (strength == null || strength === false) return input;
    return (
      <div className={clsx(styles.root, className)}>
        {input}
        <div className={styles.strength}>{strength}</div>
      </div>
    );
  },
);

PasswordField.displayName = 'PasswordField';
