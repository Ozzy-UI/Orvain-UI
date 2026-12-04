import { SegmentedControl } from '../../../SegmentedControl';

export interface CapsuleOption {
  value: string;
  label: string;
  /** Muted words after the label (a price, a count). */
  suffix?: string | undefined;
  disabled?: boolean | undefined;
}

/** A capsule radio group with a sliding thumb (the library's SegmentedControl: one tab stop, arrows move and select). */
export interface CapsuleProps {
  options: CapsuleOption[];
  value: string;
  onChange: (value: string) => void;
  label: string;
  className?: string | undefined;
  /** Ignored: every capsule is the 2xs pill now. */
  rect?: boolean | undefined;
}

export function Capsule({ options, value, onChange, label, className }: CapsuleProps) {
  return (
    <SegmentedControl
      size="2xs"
      pill
      fit="content"
      fullWidth={false}
      {...(className ? { className } : {})}
      aria-label={label}
      items={options.map((o) => ({
        value: o.value,
        label: o.label,
        ...(o.suffix ? { count: o.suffix } : {}),
        ...(o.disabled ? { disabled: true } : {}),
      }))}
      value={value}
      onValueChange={onChange}
    />
  );
}
