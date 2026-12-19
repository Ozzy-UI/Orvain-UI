import { clsx } from 'clsx';
import type { PasswordRuleState } from '@orvain/utils';
import { StatusIcon } from '../../../StatusIcon';
import { styles } from './styles';
import type { PasswordField } from './usePasswordField';
import { VisuallyHidden } from '../../../VisuallyHidden';

export interface PasswordRulesProps {
  field: Pick<PasswordField, 't' | 'rules'>;
  /** One column. Default false: two, one under 420px. */
  single?: boolean;
  /** All four are in: the list quiets down. */
  quiet?: boolean;
  /** Id of the list (the card's checklist). */
  id?: string;
}

/** The four rules whose ticks draw when met. Internal to the Password popover blocks. */
export function PasswordRules({ field, single, quiet, id }: PasswordRulesProps) {
  const { t, rules } = field;
  return (
    <ul id={id} className={clsx(styles.rules, single && styles.rulesOne, quiet && styles.rulesAll)} aria-label={t('popover.password.rulesLabel')}>
      {rules.map((r: PasswordRuleState) => (
        <li key={r.key} className={clsx(r.met && styles.met)} data-k={r.key}>
          <StatusIcon status={r.met ? 'done' : r.miss ? 'failed' : 'pending'} aria-hidden="true" />
          <span>{t(`popover.password.rule${r.key.charAt(0).toUpperCase()}${r.key.slice(1)}` as 'popover.password.ruleLen')}</span>
          <VisuallyHidden>{t(r.met ? 'popover.password.srMet' : 'popover.password.srNotMet')}</VisuallyHidden>
        </li>
      ))}
    </ul>
  );
}
