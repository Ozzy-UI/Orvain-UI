import { enDataRadios } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { SegmentedControl } from '../../../SegmentedControl';
import { rs } from './styles';

/** Yearly / Monthly switch of a plan header (a SegmentedControl; the saving is the tag after "Yearly"). */
export interface PeriodCapsuleProps {
  yearly: boolean;
  onChange: (yearly: boolean) => void;
  saving?: string | undefined;
}

export function PeriodCapsule({ yearly, onChange, saving }: PeriodCapsuleProps) {
  const t = useMessages(enDataRadios);
  return (
    <SegmentedControl
      size="2xs"
      pill
      fit="content"
      fullWidth={false}
      className={rs.period}
      aria-label={t('data.radios.billingPeriod')}
      value={yearly ? 'y' : 'm'}
      onValueChange={(v) => onChange(v === 'y')}
      items={[
        { value: 'y', label: t('data.radios.yearly'), ...(saving ? { tag: saving } : {}) },
        { value: 'm', label: t('data.radios.monthly') },
      ]}
    />
  );
}
