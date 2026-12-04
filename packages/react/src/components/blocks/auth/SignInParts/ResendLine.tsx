import { authClock, authSlots } from '@orvain/utils';
import { Link } from '../../../Link';
import { RollText } from '../../../RollText';
import { listRollClass } from '../../lists/ListParts/rollClass';
import { styles, useT } from './shell';

export interface ResendLineProps {
  /** Seconds left; 0 when the wait is over. */
  left: number;
  label?: string | undefined;
  onResend?: () => void;
}

/** "Resend in 0:28" with rolling digits, or the link once the wait is over. */
export function ResendLine({ left, label, onResend }: ResendLineProps) {
  const t = useT();
  if (left > 0)
    return (
      <span className={styles.resend}>
        {authSlots(t('data.signIn.resendIn', { time: '{time}' })).map((p, i) => ('slot' in p ? <RollText look="digits" className={listRollClass} key={i} value={authClock(left)} /> : p.text))}
      </span>
    );
  return (
    <Link size={12} className={styles.lnk} onClick={onResend}>
      {label ?? t('data.signIn.resendCode')}
    </Link>
  );
}
