import { SpinnerInline } from '../../../Spinner/SpinnerInline';
import styles from '@orvain/styles/components/blocks/overlay/StatusModalBlock/StatusModalBlock.module.css';

/** A confirm button: the label, and the busy label swapped in place so nothing shifts. */
export interface StatusLabelProps {
  idle: string;
  busy: string;
  fill?: boolean;
}

export function StatusLabel({ idle, busy, fill }: StatusLabelProps) {
  return (
    <>
      {fill ? <span className={styles.fill} aria-hidden="true" /> : null}
      <span className={styles.lbl}>
        <span className={styles.idle}>{idle}</span>
        <span className={styles.busy}>
          <SpinnerInline type="ring" size={14} aria-hidden="true" />
          {busy}
        </span>
      </span>
    </>
  );
}

