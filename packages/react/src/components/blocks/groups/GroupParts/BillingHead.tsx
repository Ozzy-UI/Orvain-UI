import { type ReactNode } from 'react';
import { enButtonGroups } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { Badge } from '../../../Badge';
import { CardHead, GroupSquare } from './GroupParts';
export interface BillingHeadProps {
  long?: boolean;
  meta?: ReactNode;
}


/** The card header of the billing panels: a receipt square, the title, what it covers and the Pro tag. */
export function BillingHead({ long, meta }: BillingHeadProps) {
  const t = useMessages(enButtonGroups);
  return (
    <CardHead
      lead={<GroupSquare glyph="receipt" />}
      sub={
        long
          ? 'What Acme Corporation International is charged when the plan renews on 1 December.'
          : 'What Acme is charged when the plan renews.'
      }
      meta={meta ?? <Badge size="2xs" pill appearance="soft" intent="brand">{t('groups.pro')}</Badge>}
    >
      {t('groups.billing')}
    </CardHead>
  );
}
