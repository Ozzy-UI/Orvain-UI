import { type ReactNode } from 'react';
import { clsx } from 'clsx';
import { IconBase } from '../../../Icon/IconBase';
import { iconCheckCircle, iconInfoCircle, iconWarningCircle } from './icons';
import type { AuthTone } from './glyphs';
import { styles } from './shell';

export interface AuthAlertProps {
  tone: AuthTone;
  title: string;
  /** The line under the title. */
  children?: ReactNode;
  actions?: ReactNode;
}

/** The approved status message: a tinted square, a title, a line and optional actions. Errors are announced; the rest are polite. */
export function AuthAlert({ tone, title, children, actions }: AuthAlertProps) {
  const icon = tone === 'error' ? iconWarningCircle : tone === 'success' ? iconCheckCircle : iconInfoCircle;
  return (
    <div className={clsx(styles.sal, tone === 'error' ? styles.stError : tone === 'success' ? styles.stSuccess : styles.stInfo)} role={tone === 'error' ? 'alert' : 'status'} tabIndex={-1}>
      <span className={styles.salTile} aria-hidden="true">
        <IconBase icon={icon} size={16} />
      </span>
      <div className={styles.salTxt}>
        <p className={styles.salTtl}>{title}</p>
        {children ? <p className={styles.salBd}>{children}</p> : null}
        {actions ? <div className={styles.salAct}>{actions}</div> : null}
      </div>
    </div>
  );
}
