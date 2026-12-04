import { SegmentedControl } from '../../../SegmentedControl';
import { rs } from './styles';

/** A small radio group of choices (a time, a day, a range): a SegmentedControl, arrows move and select. */
export interface ChipsProps {
  label: string;
  options: readonly string[];
  value: string;
  onChange: (value: string) => void;
}

export function Chips({ label, options, value, onChange }: ChipsProps) {
  return (
    <SegmentedControl
      size="2xs"
      pill
      fit="content"
      fullWidth={false}
      className={rs.chips}
      aria-label={label}
      value={value}
      onValueChange={(v) => onChange(v)}
      items={options.map((o) => ({ value: o, label: o }))}
    />
  );
}
