import { clsx } from 'clsx';
import { enDataMetricParts } from '@orvain/utils';
import { Dropdown } from '../Dropdown';
import { DropdownMenuItem } from '../DropdownMenuItem';
import { SegmentedControl } from '../SegmentedControl';
import { useMessages } from '../../internal/useMessages';
import styles from '@orvain/styles/components/MetricParts/MetricParts.module.css';

export interface MetricPeriodOption {
  value: string;
  label: string;
}
export interface MetricPeriodProps {
  /** Names the control for assistive tech ("Revenue period"). Default: the card title. */
  label: string;
  options: MetricPeriodOption[];
  value: string;
  onValueChange: (value: string) => void;
  /** `segmented` for two or three short periods; `menu` for longer lists or narrow cards (default `segmented`). */
  variant?: 'segmented' | 'menu';
  className?: string;
}

/** The period of a metric card: a segmented control, or a quiet menu button. Changing it updates the whole card. */
export function MetricPeriod({
  label,
  options,
  value,
  onValueChange,
  variant = 'segmented',
  className,
}: MetricPeriodProps) {
  const t = useMessages(enDataMetricParts);
  const name = t('data.metricParts.period', { title: label });
  if (variant === 'segmented') {
    return (
      <span className={clsx(styles.period, className)}>
        <SegmentedControl
          size="2xs"
          pill
          fullWidth={false}
          aria-label={name}
          items={options}
          value={value}
          onValueChange={(v) => onValueChange(v)}
        />
      </span>
    );
  }
  const current = options.find((o) => o.value === value) ?? options[0];
  return (
    <span className={clsx(styles.period, className)}>
      <Dropdown
        pill
        triggerLook="quiet"
        aria-label={name}
        trigger={current?.label}
      >
        {options.map((o) => (
          <DropdownMenuItem
            key={o.value}
            pill
            label={o.label}
            showCheckbox
            checked={o.value === value}
            onClick={() => onValueChange(o.value)}
          />
        ))}
      </Dropdown>
    </span>
  );
}
