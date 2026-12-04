import { enDataRadios, formatWhole, radioPlanPrice, type RadioPlanOption } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { RollText } from '../../../RollText';
import { rollClass } from '../../checkboxes/CheckboxParts/styles';

/** The rolling price of a plan, with "/mo" after it. */
export interface PlanPriceProps {
  plan: RadioPlanOption;
  yearly: boolean;
}

export function PlanPrice({ plan, yearly }: PlanPriceProps) {
  const t = useMessages(enDataRadios);
  return (
    <>
      <RollText look="digits" value={formatWhole(radioPlanPrice(plan, yearly))} className={rollClass} />
      <small>{t('data.radios.perMonth')}</small>
    </>
  );
}
