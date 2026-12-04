import { useId, useState } from 'react';
import { clsx } from 'clsx';
import { enCommon, enNavigationOnboardingChecklist } from '@orvain/utils';
import { Checkbox } from '../../../Checkbox';
import { ProgressBar } from '../../../ProgressBar';
import { Text } from '../../../Text';
import { VisuallyHidden } from '../../../VisuallyHidden';
import { useMessages } from '../../../../internal/useMessages';
import type { GettingStartedProgress, GettingStartedTaskData } from '../ListParts/types';
import parts from '@orvain/styles/components/blocks/lists/ListParts/ListParts.module.css';
import styles from '@orvain/styles/components/blocks/lists/GettingStartedBlock/GettingStartedPlain.module.css';

export interface GettingStartedPlainProps {
  title: string;
  description?: string | undefined;
  tasks: GettingStartedTaskData[];
  defaultDone: string[];
  progress: GettingStartedProgress;
  bare: boolean;
  onDoneChange?: ((id: string, done: boolean) => void) | undefined;
  className?: string | undefined;
}

/** The plain look of GettingStartedBlock: a flat list of tasks you tick. */
export function GettingStartedPlain({ title, description, tasks, defaultDone, progress, bare, onDoneChange, className }: GettingStartedPlainProps) {
  const t = useMessages(enCommon, enNavigationOnboardingChecklist);
  const uid = useId();
  const [done, setDone] = useState<ReadonlySet<string>>(() => new Set(defaultDone));
  const n = tasks.filter((task) => done.has(task.id)).length;
  const total = tasks.length;
  const label = t('navigation.onboardingChecklist.progress', { done: n, total });
  const toggle = (id: string, next: boolean) => {
    const set = new Set(done);
    if (next) set.add(id);
    else set.delete(id);
    setDone(set);
    onDoneChange?.(id, next);
  };
  const body = (
    <div className={clsx(styles.plain, bare && styles.bare)} data-bare={bare ? '' : undefined}>
      <header className={styles.header}>
        <div>
          <h3 className={styles.title}>{title}</h3>
          {description ? <Text size={14} weight="inherit" tone="secondary" leading="inherit" className={styles.desc}>{description}</Text> : null}
        </div>
        {progress === 'count' ? (
          <span className={styles.count}>
            <span aria-hidden="true">{`${n}/${total}`}</span>
            <VisuallyHidden>{label}</VisuallyHidden>
          </span>
        ) : null}
      </header>
      {progress === 'bar' ? <ProgressBar track="soft" value={total ? (n / total) * 100 : 0} label={label} showValue intent="brand" className={styles.progress} /> : null}
      <ul className={styles.list}>
        {tasks.map((task) => {
          const isDone = done.has(task.id);
          const boxId = `${uid}-${task.id}`;
          return (
            <li key={task.id} className={clsx(styles.item, isDone && styles.itemDone)}>
              <Checkbox id={boxId} className={styles.check} checked={isDone} onCheckedChange={(next) => toggle(task.id, next)} />
              <div className={styles.body}>
                <label htmlFor={boxId} className={styles.itemTitle}>{task.title}</label>
                {task.meta != null ? <div className={styles.itemMeta}>{task.meta}</div> : null}
                {task.description ? <Text size={14} weight="inherit" tone="secondary" leading="inherit" className={styles.itemDesc}>{task.description}</Text> : null}
              </div>
              {task.trailing != null ? <div className={styles.trailing}>{task.trailing}</div> : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
  if (bare) return <section className={clsx(parts.root, className)}>{body}</section>;
  return (
    <section className={clsx(parts.root, className)}>
      <div className={parts.card}>{body}</div>
    </section>
  );
}
