import { SegmentedControl } from '../../../SegmentedControl';

export interface RangeSegmentedProps {
  /** The group's accessible name. */
  label: string;
  options: readonly { value: string; text: string }[];
  /** The checked option's value. */
  value: string;
  onChange: (value: string) => void;
}

/** The 36px capsule (APG radio group) whose thumb slides to the checked option. Internal to the range blocks. */
export function RangeSegmented({ label, options, value, onChange }: RangeSegmentedProps) {
  return <SegmentedControl fullWidth={false} pill size="36" aria-label={label} items={options.map((o) => ({ value: o.value, label: o.text }))} value={value} onValueChange={onChange} />;
}
