import { useId } from 'react';
import { clsx } from 'clsx';
import { Switch } from '../../../Switch';
import { groupStyles as styles } from './GroupParts';
export interface SwitchRowProps {
  label: string;
  description: string;
  checked: boolean;
  onChange: (next: boolean) => void;
  top?: boolean;
}


/** A switch row: the label, what it does in a line, and the approved switch. */
export function SwitchRow({
  label,
  description,
  checked,
  onChange,
  top = true,
}: SwitchRowProps) {
  const id = useId();
  return (
    <div className={clsx(styles.swr, top && styles.swrTop)}>
      <div className={styles.tx}>
        <b id={`${id}-l`}>{label}</b>
        <span id={`${id}-d`} key={String(checked)} className={styles.swap}>
          {description}
        </span>
      </div>
      <Switch
        intent="brand"
        icon
        checked={checked}
        onCheckedChange={onChange}
        aria-labelledby={`${id}-l`}
        aria-describedby={`${id}-d`}
      />
    </div>
  );
}
