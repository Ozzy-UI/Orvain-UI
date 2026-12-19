import { StepBullet } from '../../../StepBullet';
import { StepConnector } from '../../../StepConnector';
import { NarrowDash } from '../../../NarrowDash';
import styles from '@orvain/styles/components/blocks/forms/FormBlocks/FormBlocks.module.css';
import { VisuallyHidden } from '../../../VisuallyHidden';

export interface NextStep {
  title: string;
  note?: string;
  /** Done: the bullet ticks. */
  done?: boolean;
  /** The step in progress. */
  current?: boolean;
}

export interface NextRailProps {
  steps: readonly NextStep[];
}

/** "What happens next" as a rail of step bullets; each node says Done, Next or Later for screen readers. */
export function NextRail({ steps }: NextRailProps) {
  return (
    <ol className={styles.rail}>
      {steps.map((s, i) => (
        <li key={i} className={styles.railItem}>
          <StepBullet as="span" size="sm" className={styles.node} number={i + 1} state={s.done ? 'done' : s.current ? 'current' : 'upcoming'} aria-hidden="true" />
          {i < steps.length - 1 ? <StepConnector orientation="vertical" className={styles.railLine} /> : null}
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
