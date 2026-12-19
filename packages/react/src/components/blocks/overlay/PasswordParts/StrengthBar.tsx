import type { PasswordTier } from '@orvain/utils';
import { ProgressBar } from '../../../ProgressBar';
import { styles } from './styles';

export interface StrengthBarProps {
  tier: PasswordTier;
  label: string;
  verdict: string;
}

/** Four segments in the status colours, "Strength" and the verdict. Internal to the Password popover blocks. */
export function StrengthBar({ tier, label, verdict }: StrengthBarProps) {
  return (
    <div className={styles.str}>
      <ProgressBar className={styles.bar} data-t={tier} segments={4} value={tier} max={4} aria-hidden="true" />
      <div className={styles.strHead}>
        <span>{label}</span>
        <b className={styles.vd} data-t={tier}>
          {verdict}
        </b>
      </div>
    </div>
  );
}
