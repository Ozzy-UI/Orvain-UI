import { SegmentedControl } from '../../../SegmentedControl';
import styles from '@orvain/styles/components/blocks/groups/GroupBlocks/GroupBlocks.module.css';
import type { CapsuleOption } from './GroupPartsKit';

export interface CapsuleProps {
  label: string;
  options: readonly CapsuleOption[];
  value: string;
  onChange: (value: string) => void;
  variant: 'field' | 'bill';
}

/** A capsule radio group with a sliding thumb (the library's SegmentedControl: one tab stop, arrows move and select). */
export function Capsule({ label, options, value, onChange, variant }: CapsuleProps) {
  return (
    <SegmentedControl
      size={variant === 'field' ? '36' : '40'}
      rounded={variant === 'field'}
      fit="content"
      fullWidth={false}
      {...(variant === 'field' ? { className: styles.fcapHost } : {})}
      aria-label={label}
      items={options.map((o) => ({ value: o.value, ...(typeof o.label === 'string' ? { label: o.label } : {}) }))}
      value={value}
      onValueChange={onChange}
      renderItem={(item) => {
        const o = options.find((x) => x.value === item.value);
        if (!o) return null;
        return (
          <>
            {o.short != null ? (
              <>
                <span className={styles.lg}>{o.label}</span>
                <span className={styles.sh}>{o.short}</span>
              </>
            ) : (
              o.label
            )}
            {o.extra != null ? <span className={styles.sv}>{o.extra}</span> : null}
          </>
        );
      }}
    />
  );
}
