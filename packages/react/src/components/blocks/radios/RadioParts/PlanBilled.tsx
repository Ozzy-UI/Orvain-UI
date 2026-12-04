import { enDataRadios, formatWhole, type RadioPlanOption } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { SwapText } from './SwapText';

/** How a plan is billed, as one line that swaps when the period changes. */
export interface PlanBilledProps {
  plan: RadioPlanOption;
  yearly: boolean;
}

export function PlanBilled({ plan, yearly }: PlanBilledProps) {
  const t = useMessages(enDataRadios);
  const text = !plan.yearly ? t('data.radios.freeForever') : yearly ? t('data.radios.billedYearly', { total: formatWhole(plan.yearly * 12) }) : t('data.radios.billedMonthly');
  return <SwapText value={text} />;
}
