import { STATUS_ORDER, type OrvainTranslate, type StatusKey } from '@orvain/utils';
import { SegmentedControl } from '../../../SegmentedControl';

/** The status switch: a radio group with a sliding thumb. */
export interface StatusSwitchProps {
  status: StatusKey;
  onPick: (k: StatusKey) => void;
  t: OrvainTranslate;
}

export function StatusSwitch({ status, onPick, t }: StatusSwitchProps) {
  return (
    <SegmentedControl
      size="36"
      pill
      fullWidth={false}
      aria-label={t('data.statusModal.statusGroup')}
      items={STATUS_ORDER.map((k) => ({ value: k, label: t(`data.statusModal.${k}`) }))}
      value={status}
      onValueChange={(v) => onPick(v as StatusKey)}
    />
  );
}
