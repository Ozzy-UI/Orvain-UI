import { clsx } from 'clsx';
import { iconCheck } from '@orvain/icons';
import { IconBase } from '../../../Icon/IconBase';
import { NarrowDash } from '../../../NarrowDash';
import styles from '@orvain/styles/components/blocks/forms/FormBlocks/FormBlocks.module.css';
import { VisuallyHidden } from '../../../VisuallyHidden';

export interface NextStep {
  title: string;
  note?: string;
  /** Done: the node ticks and the rail fills to it. */
  done?: boolean;
  /** The step in progress. */
  current?: boolean;
}

export interface NextRailProps {
  steps: readonly NextStep[];
}

/** "What happens next" as a rail of nodes; each node says Done, Next or Later for screen readers. */
export function NextRail({ steps }: NextRailProps) {
  return (
    <ol className={styles.rail}>
      {steps.map((s, i) => (
        <li key={i} className={clsx(styles.railItem, s.done && styles.railDone, s.current && styles.railCur)}>
          <span className={styles.node} aria-hidden="true">
            {s.done ? <IconBase icon={iconCheck} size={11} strokeWidth={2.6} /> : null}
          </span>
          <span className={styles.railText}>
            <b>{s.title}</b>
            {s.note ? (
              <span>
                <NarrowDash text={s.note} figures />
              </span>
            ) : null}
          </span>
          <VisuallyHidden>{s.done ? 'Done' : s.current ? 'Next' : 'Later'}</VisuallyHidden>
        </li>
      ))}
    </ol>
  );
}
