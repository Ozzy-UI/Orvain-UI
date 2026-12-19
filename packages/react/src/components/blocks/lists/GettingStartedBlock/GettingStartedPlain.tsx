import { useId, useState } from 'react';
import { clsx } from 'clsx';
import { enCommon, enNavigationOnboardingChecklist } from '@orvain/utils';
import { Checkbox } from '../../../Checkbox';
import { ProgressBar } from '../../../ProgressBar';
import { Text } from '../../../Text';
import { CardHeader } from '../ListParts/CardHeader';
import { ListRow } from '../../../ListRow';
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
      <CardHeader
        className={styles.header}
        title={title}
        description={description}
        end={
          progress === 'count' ? (
            <Text as="span" size={14} weight="semiBold" tone="secondary" numeric>
              <span aria-hidden="true">{`${n}/${total}`}</span>
              <VisuallyHidden>{label}</VisuallyHidden>
            </Text>
          ) : undefined
        }
      />
      {progress === 'bar' ? <ProgressBar track="soft" size="md" value={total ? (n / total) * 100 : 0} label={label} showValue intent="brand" /> : null}
      <ul className={styles.list}>
        {tasks.map((task) => {
          const isDone = done.has(task.id);
          const boxId = `${uid}-${task.id}`;
          return (
            <li key={task.id} className={clsx(styles.item, isDone && styles.itemDone)}>
              <ListRow
                as="div"
                leading={<Checkbox id={boxId} size={18} shape="round" brand checked={isDone} onCheckedChange={(next) => toggle(task.id, next)} />}
                title={<label htmlFor={boxId} className={styles.title}>{task.title}</label>}
                description={task.description ?? task.meta}
                meta={task.description ? task.meta : undefined}
                trailing={task.trailing}
              />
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
