import { enButtonGroups } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { RollText } from '../../../RollText';

export interface PlanPriceProps {
  value: string;
}

/** A price that rolls to the next one, with "/seat" after it. */
export function PlanPrice({ value }: PlanPriceProps) {
  const t = useMessages(enButtonGroups);
  return (
    <>
      <RollText look="chars" value={value} />
      <small> {t('groups.perSeat')}</small>
    </>
  );
}
