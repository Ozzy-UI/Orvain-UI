import { type ReactNode } from 'react';
import { clsx } from 'clsx';
import { IconBase } from '../../../Icon/IconBase';
import { iconCheckCircle, iconInfoCircle, iconWarningCircle } from './icons';
import { styles } from './shell';

export interface AuthFieldProps {
  id: string;
  label: string;
  hint?: string | undefined;
  tone?: 'err' | 'warn' | 'ok' | undefined;
  labelFor?: boolean;
  /** A link at the end of the label row. */
  end?: ReactNode;
  /** The footer line; nothing when empty. */
  foot?: ReactNode;
  children: ReactNode;
}

/** Label row (with an optional link at the end), hint, the box, and the footer line. */
export function AuthField({ id, label, hint, tone, labelFor = true, end, foot, children }: AuthFieldProps) {
  return (
    <div className={styles.fld}>
      <div className={styles.fTop}>
        <label className={styles.fLab} htmlFor={labelFor ? `${id}-i` : undefined}>
          {label}
        </label>
        {end}
      </div>
      {hint ? (
        <p className={styles.fHint} id={`${id}-h`}>
          {hint}
        </p>
      ) : null}
      {children}
      <div className={styles.fFoot} id={`${id}-f`}>
        <span className={clsx(styles.fm, tone === 'err' && styles.fmErr, tone === 'ok' && styles.fmOk, tone === 'warn' && styles.fmWarn)}>
          {foot ? (
            <>
              <IconBase icon={tone === 'err' || tone === 'warn' ? iconWarningCircle : tone === 'ok' ? iconCheckCircle : iconInfoCircle} size={14} />
              <span className={styles.msg}>{foot}</span>
            </>
          ) : null}
        </span>
      </div>
    </div>
  );
}
