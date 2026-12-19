import { iconLockRounded } from '@orvain/icons';
import { PASSWORD_RING_RADIUS, type PasswordTier } from '@orvain/utils';
import { IconBase } from '../../../Icon/IconBase';
import { ProgressRing } from '../../../ProgressRing';
import { styles } from './styles';

export interface PasswordRingProps {
  tier: PasswordTier;
  /** Rules met, 0 to 4: the arc fills a quarter per rule. */
  met: number;
}

/** The padlock in a ring that fills a quarter per rule. Internal to the Password popover blocks. */
export function PasswordRing({ tier, met }: PasswordRingProps) {
  return (
    <span className={styles.ring} data-t={tier} aria-hidden="true">
      <ProgressRing className={styles.ringSvg} value={met} max={4} size={24} radius={PASSWORD_RING_RADIUS} />
      <IconBase className={styles.ringLock} icon={iconLockRounded} size={12} />
    </span>
  );
}
