import { iconCheck01, iconLockRounded, iconMailRounded, iconTextAllCaps, iconWarningCircleRounded } from '@orvain/icons';
import { useCallback, useId, type CSSProperties, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { PASSWORD_DEMO_EMAIL, PASSWORD_DEMO_EMAIL_LONG } from '@orvain/utils';
import { Input } from '../../../Input';
import { PasswordField } from '../../../PasswordField';
import { FlatButton } from '../../../FlatButton';
import { ProgressBar } from '../../../ProgressBar';
import { Text } from '../../../Text';
import { IconBase } from '../../../Icon/IconBase';
import popStyles from '@orvain/styles/components/blocks/overlay/Popover/Popover.module.css';
import { styles } from './styles';
import type { PasswordField as PasswordFieldState } from './usePasswordField';
import { LiveRegion } from '../../../LiveRegion';

export interface PasswordAppProps {
  field: PasswordFieldState;
  /** Long labels and a long address, to see how the layout copes. */
  long?: boolean | undefined;
  /** Replaces the padlock before the input (the ring). */
  lead?: ReactNode;
  /** Sits between the input and the eye chip (the copy chip). */
  extra?: ReactNode;
  /** The meter along the lower edge of the box (the Suggest look). */
  meter?: boolean | undefined;
  /** Id of the card that describes the field; the input points at it while it is open. */
  describedBy?: string | undefined;
  /** Elements that count as the field (the card goes here, after the box). */
  children?: ReactNode;
  /** Card width cap in px. */
  maxWidth?: number | undefined;
  /** Block reserve height in px, so the card has room. */
  minHeight?: number | undefined;
  className?: string | undefined;
  /** The password field's own focus and typing hooks. */
  onInputFocus?: (() => void) | undefined;
  onTyped?: (() => void) | undefined;
  onLeave?: (() => void) | undefined;
}

/**
 * The sign-up card the Password popover blocks hang off: the approved password
 * field (label, padlock, input, eye chip, footer line) under a work email, and a
 * Create account button. The card goes in as `children`, after the box. Internal
 * to the Password popover blocks.
 */
export function PasswordApp({ field: f, long, lead, extra, meter, describedBy, children, maxWidth, minHeight, className, onInputFocus, onTyped, onLeave }: PasswordAppProps) {
  const { t } = f;
  const uid = useId();
  const emailId = `${uid}e`;
  const inputId = `${uid}i`;
  const footId = `${uid}f`;
  const err = f.foot.kind === 'err';
  /** The password is the library PasswordField: its input is the control, its field box anchors the card. */
  const bindInput = useCallback(
    (el: HTMLInputElement | null) => {
      f.inputRef.current = el;
      f.boxRef.current = el?.closest<HTMLDivElement>('[data-field-box]') ?? null;
    },
    [f.inputRef, f.boxRef],
  );
  const footIcon = f.foot.kind === 'err' ? iconWarningCircleRounded : f.foot.kind === 'warn' ? iconTextAllCaps : iconCheck01;
  const footText =
    f.foot.kind === 'err'
      ? f.addText(f.value)
      : f.foot.kind === 'warn'
        ? t('popover.password.footCaps')
        : f.foot.kind === 'ok'
          ? t('popover.password.footStrong')
          : '';

  return (
    <div data-password-root className={clsx(styles.root, className)} style={{ ...(minHeight ? { '--pw-min-height': `${minHeight}px` } : null), ...(maxWidth ? { '--pw-app-width': `${maxWidth}px` } : null) } as CSSProperties}>
      <div className={clsx(styles.app, popStyles.stageCard)}>
        <div className={styles.appHead}>
          <div className={styles.appTtl}>
            <Text as="span" size={16} weight="bold" tone="inherit" leading="auto">{t('popover.password.appTitle')}</Text>
            <Text as="span" size={12} weight="medium" tone="muted" leading="auto" numeric>{t(long ? 'popover.password.appSubLong' : 'popover.password.appSub')}</Text>
          </div>
        </div>
        <div className={styles.form}>
          <Input
            id={emailId}
            size={44}
            label={t('popover.password.emailLabel')}
            optional={false}
            leadingIcon={<IconBase icon={iconMailRounded} size={16} />}
            type="email"
            autoComplete="email"
            defaultValue={long ? PASSWORD_DEMO_EMAIL_LONG : PASSWORD_DEMO_EMAIL}
          />
          <div ref={f.fieldRef} className={styles.fld} onBlur={(e) => {
            f.onGroupBlur(e);
            if (!(e.relatedTarget && f.fieldRef.current?.contains(e.relatedTarget as Node))) onLeave?.();
          }}>
            <PasswordField
              ref={bindInput}
              id={inputId}
              size={44}
              label={t(long ? 'popover.password.passwordLabelLong' : 'popover.password.passwordLabel')}
              optional={false}
              state={err ? 'error' : 'default'}
              className={clsx(lead != null && styles.leadWide)}
              leadingIcon={lead ?? <IconBase icon={iconLockRounded} size={16} />}
              revealed={f.shown}
              onRevealedChange={f.toggleShown}
              toggleLabel={t(f.shown ? 'popover.password.hide' : 'popover.password.show')}
              endAdornment={extra}
              strength={
                meter ? (
                  <ProgressBar className={styles.mtr} data-t={f.tier} value={f.tier} max={4} size="2" aria-hidden="true" />
                ) : undefined
              }
              autoComplete="new-password"
              placeholder={t(long ? 'popover.password.placeholderLong' : 'popover.password.placeholder')}
              aria-required="true"
              aria-invalid={err}
              aria-describedby={clsx(describedBy, footId) || undefined}
              value={f.value}
              onChange={(e) => {
                f.onInput(e);
                onTyped?.();
              }}
              onFocus={() => onInputFocus?.()}
              onKeyDown={f.onKeyEvent}
              onKeyUp={f.onKeyEvent}
              onBlur={f.onCapsBlur}
            />
            <div id={footId} className={styles.foot} aria-live="polite">
              {footText ? (
                <span className={clsx(styles.fm, f.foot.kind === 'err' && styles.fmErr, f.foot.kind === 'warn' && styles.fmWarn, f.foot.kind === 'ok' && styles.fmOk)}>
                  <IconBase icon={footIcon} size={14} />
                  <span>{footText}</span>
                </span>
              ) : null}
            </div>
            {children}
          </div>
          <FlatButton variant="primary" intent="neutral" size="44" pill leftIcon={false} rightIcon={false} className={styles.create} onClick={f.create}>
            {t('popover.password.create')}
          </FlatButton>
        </div>
      </div>
      <LiveRegion role="status" message={f.said} />
    </div>
  );
}
