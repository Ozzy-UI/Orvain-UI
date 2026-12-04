import { STATUS_ORDER, type OrvainTranslate, type StatusKey } from '@orvain/utils';
import { SegmentedControl, type SegmentedControlDot } from '../../../SegmentedControl';

/** The status switch: a radio group with a sliding thumb. */
export interface StatusSwitchProps {
  status: StatusKey;
  onPick: (k: StatusKey) => void;
  t: OrvainTranslate;
  disabled: boolean;
}

const DOT: Record<StatusKey, SegmentedControlDot> = { error: 'error', warning: 'warning', success: 'success', info: 'brand' };

export function StatusSwitch({ status, onPick, t, disabled }: StatusSwitchProps) {
  return (
    <SegmentedControl
      size="36"
      fullWidth={false}
      aria-label={t('data.statusModal.statusGroup')}
      disabled={disabled}
      items={STATUS_ORDER.map((k) => ({ value: k, label: t(`data.statusModal.${k}`), dot: DOT[k] }))}
      value={status}
      onValueChange={(v) => onPick(v as StatusKey)}
    />
  );
}
