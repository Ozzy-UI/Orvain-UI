import { useEffect, useId, useRef, useState } from 'react';
import { clsx } from 'clsx';
import { iconCheck } from '@orvain/icons';
import { checklistMinutesLeft, checklistPercent, enDataLists, nextUndoneIndex } from '@orvain/utils';
import { FlatButton } from '../../../FlatButton';
import { IconBase } from '../../../Icon/IconBase';
import { ProgressRing } from '../../../ProgressRing';
import { useMessages } from '../../../../internal/useMessages';
import { RollText } from '../../../RollText';
import type { GettingStartedProgress, GettingStartedStepData, GettingStartedTaskData } from '../ListParts/types';
import { GettingStartedPlain } from './GettingStartedPlain';
import { Text } from '../../../Text';
import parts from '@orvain/styles/components/blocks/lists/ListParts/ListParts.module.css';
import styles from '@orvain/styles/components/blocks/lists/GettingStartedBlock/GettingStartedBlock.module.css';
import { LiveRegion } from '../../../LiveRegion';
import { AccordionSection } from '../../../Accordion';

export interface GettingStartedBlockProps {
  /** Heading ("Get started with Orvain"). */
  title: string;
  /** The steps of the `steps` look (the default). */
  steps?: GettingStartedStepData[];
  /** `steps`: a ring and an accordion, one step open at a time (default). `plain`: a flat list of `tasks` you tick, with a progress bar or count. */
  look?: 'steps' | 'plain';
  /** The tasks of the `plain` look: a title, a sentence, a meta line and a trailing status each. */
  tasks?: GettingStartedTaskData[];
  /** Plain look: a `bar` (default), a `count` ("3/6") in the header, or `none`. */
  progress?: GettingStartedProgress;
  /** Plain look: a sentence under the title. */
  description?: string;
  /** Plain look: drop the card frame, e.g. to sit inside another card. Default false. */
  bare?: boolean;
  /** Step or task ids that are done at first. */
  defaultDone?: string[];
  /** The step that is open first. Default: the first one that is not done. */
  defaultOpen?: string | null;
  /** The line when everything is done. Default "You’re all set. Nice work." */
  doneLine?: string;
  /** A step's own button was pressed. */
  onStepAction?: (id: string) => void;
  /** A step was marked done or not done. */
  onDoneChange?: (id: string, done: boolean) => void;
  className?: string;
}

/**
 * Getting-started checklist, next step: a ring that fills, and only the next
 * step open. The steps are an APG accordion: any step opens, a done step
 * reopens to be undone. Marking the open step done closes it with a check
 * while the next undone one opens (and takes focus); the ring's percentage
 * rolls and at 100 turns into a check. Each step says how long it takes and
 * the header says how long is left. Up, Down, Home and End move between the
 * step headers.
 */
export function GettingStartedBlock({ title, steps = [], look = 'steps', tasks = [], progress = 'bar', description, bare = false, defaultDone = [], defaultOpen, doneLine, onStepAction, onDoneChange, className }: GettingStartedBlockProps) {
  if (look === 'plain') {
    return <GettingStartedPlain title={title} description={description} tasks={tasks} defaultDone={defaultDone} progress={progress} bare={bare} onDoneChange={onDoneChange} className={className} />;
  }
  return <GettingStartedSteps title={title} steps={steps} defaultDone={defaultDone} defaultOpen={defaultOpen} doneLine={doneLine} onStepAction={onStepAction} onDoneChange={onDoneChange} className={className} />;
}

type GettingStartedStepsProps = { [K in 'title' | 'defaultOpen' | 'doneLine' | 'onStepAction' | 'onDoneChange' | 'className']: GettingStartedBlockProps[K] | undefined } & { steps: GettingStartedStepData[]; defaultDone: string[] };

function GettingStartedSteps({ title, steps, defaultDone, defaultOpen, doneLine, onStepAction, onDoneChange, className }: GettingStartedStepsProps) {
  const t = useMessages(enDataLists);
  const uid = useId();
  const [done, setDone] = useState<ReadonlySet<string>>(() => new Set(defaultDone));
  const [open, setOpen] = useState<string | null>(() => (defaultOpen !== undefined ? defaultOpen : (steps.find((s) => !defaultDone.includes(s.id))?.id ?? null)));
  const [announcement, setAnnouncement] = useState('');
  const heads = useRef(new Map<string, HTMLButtonElement | null>());
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const n = done.size;
  const total = steps.length;
  const percent = checklistPercent(n, total);
  const mins = checklistMinutesLeft(steps, done);
  const all = n === total && total > 0;
  const [before = '', after = ''] = t('data.lists.timeLeft', { time: '\u0001' }).split('\u0001');

  const finish = (id: string, i: number) => {
    const next = new Set(done).add(id);
    setDone(next);
    onDoneChange?.(id, true);
    const step = steps[i] as GettingStartedStepData;
    setAnnouncement(t('data.lists.stepIsDone', { title: step.title }));
    setOpen(null);
    const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    timer.current = setTimeout(
      () => {
        const j = nextUndoneIndex(steps, next, i);
        const target = j >= 0 ? (steps[j] as GettingStartedStepData).id : id;
        setOpen(j >= 0 ? target : null);
        heads.current.get(target)?.focus({ preventScroll: true });
      },
      reduced ? 0 : 340,
    );
  };

  const move = (e: React.KeyboardEvent, i: number) => {
    const to = e.key === 'ArrowDown' ? Math.min(i + 1, total - 1) : e.key === 'ArrowUp' ? Math.max(i - 1, 0) : e.key === 'Home' ? 0 : e.key === 'End' ? total - 1 : -1;
    if (to < 0) return;
    e.preventDefault();
    heads.current.get((steps[to] as GettingStartedStepData).id)?.focus();
  };

  return (
    <section className={clsx(parts.root, styles.root, className)}>
      <div className={clsx(parts.card, all && styles.all)}>
        <div className={styles.head}>
          <span className={styles.ring} role="img" aria-label={t('data.lists.percentDone', { percent })}>
            <ProgressRing value={n} max={total} size={52} radius={22} strokeWidth={4} />
            <span className={styles.percent}>
              <RollText look="digits" className={parts.roll} value={`${percent}%`} />
            </span>
            <span className={styles.ringDone} aria-hidden="true">
              <IconBase icon={iconCheck} size={22} strokeWidth={2.4} />
            </span>
          </span>
          <div className={styles.text}>
            <h3 className={styles.title}>{title}</h3>
            <Text size={14} weight="inherit" tone="muted" leading="inherit" className={styles.left}>
              {all ? (
                (doneLine ?? t('data.lists.allSet'))
              ) : (
                <>
                  {t('data.lists.doneOf', { done: n, total })} · {before}
                  <b>
                    <RollText look="digits" className={parts.roll} value={t('data.lists.minutes', { count: mins })} />
                  </b>
                  {after}
                </>
              )}
            </Text>
          </div>
        </div>
        <ol className={styles.steps}>
          {steps.map((s, i) => {
            const isDone = done.has(s.id);
            const isOpen = open === s.id;
            return (
              <AccordionSection
                as="li"
                key={s.id}
                className={clsx(styles.step, isDone && styles.done, isOpen && styles.open)}
                headingLevel={4}
                headerId={`${uid}-h${i}`}
                panelId={`${uid}-b${i}`}
                open={isOpen}
                onToggle={() => setOpen(isOpen ? null : s.id)}
                divider={false}
                fade
                markSize={16}
                markStroke={1.5}
                headerProps={{
                  ref: (el) => void heads.current.set(s.id, el),
                  'aria-description': isDone ? t('data.lists.stepDone', { title: s.title }) : t('data.lists.stepMinutes', { title: s.title, minutes: s.minutes }),
                  onKeyDown: (e) => move(e, i),
                }}
                lead={
                  <span className={styles.num} aria-hidden="true">
                    {isDone ? <IconBase icon={iconCheck} size={13} strokeWidth={2.4} /> : i + 1}
                  </span>
                }
                title={<span className={styles.strike}>{s.title}</span>}
                trailing={
                  <>
                    {' '}
                    <span className={styles.minutes}>{t('data.lists.minutes', { count: s.minutes })}</span>
                  </>
                }
                contentClassName={styles.bodyIn}
              >
                <p>{s.description}</p>
                <div className={styles.actions}>
                  <FlatButton
                    variant="primary"
                    intent="neutral"
                    size="xs"
                    pill
                    leftIcon={false}
                    rightIcon={false}
                    onClick={() => {
                      setAnnouncement(t('data.lists.opened', { name: s.actionLabel }));
                      onStepAction?.(s.id);
                    }}
                  >
                    {s.actionLabel}
                  </FlatButton>
                  <FlatButton
                    variant="secondary"
                    intent="neutral"
                    size="xs"
                    pill
                    leftIcon={false}
                    rightIcon={false}
                    onClick={() => {
                      if (isDone) {
                        const next = new Set(done);
                        next.delete(s.id);
                        setDone(next);
                        onDoneChange?.(s.id, false);
                        setAnnouncement(t('data.lists.stepNotDone', { title: s.title }));
                      } else finish(s.id, i);
                    }}
                  >
                    {isDone ? t('data.lists.markNotDone') : t('data.lists.markDone')}
                  </FlatButton>
                </div>
              </AccordionSection>
            );
          })}
        </ol>
        <LiveRegion role="status" message={announcement} />
      </div>
    </section>
  );
}
