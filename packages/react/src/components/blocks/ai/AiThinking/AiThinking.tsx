import { forwardRef, useEffect, useId, useRef, useState, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { iconPause, iconStop, iconTimelineCancel, iconTimelineHourglass, iconTimelineTick, type IconDefinition, type IconSource } from '@orvain/icons';
import { enCommon, enGeneralAiThinking, type OrvainMessageKey } from '@orvain/utils';
import type { LogoName } from '@orvain/assets';
import { SourceTile } from '../../../../internal/SourceTile';
import { FlatButton } from '../../../FlatButton';
import { IconBase } from '../../../Icon/IconBase';
import { AiShimmerText } from '../../../AiShimmerText';
import { AnimatedNumber } from '../../../AnimatedNumber';
import { SpinnerInline } from '../../../Spinner/SpinnerInline';
import { Avatar } from '../../../Avatar';
import { StatusIcon } from '../../../StatusIcon';
import { Tag } from '../../../Tag';
import type { PersonaId } from '../../../Avatar/personas';
import { Timeline, type TimelineItem } from '../../data/Timeline';
import { TimelineStatusIcon } from '../../data/TimelineStatusIcon';
import type { TimelineProgressState } from '../../data/TimelineConnectorLine';
import { useControllableState } from '../../../../internal/useControllableState';
import { useMessages } from '../../../../internal/useMessages';
import { Text } from '../../../Text';
import styles from '@orvain/styles/components/blocks/ai/AiThinking/AiThinking.module.css';
import { Fold } from '../../../Fold';
import { VisuallyHidden } from '../../../VisuallyHidden';
import { Stack } from '../../../Stack';

/** `working` while the assistant reasons, then `done` (or `error`). */
export type AiThinkingStatus = 'working' | 'done' | 'error';
/** State of one reasoning step. `paused` and `stopped`: a run held or
 *  stopped at this step (two bars, a small square). */
export type AiThinkingStepState = 'done' | 'active' | 'pending' | 'error' | 'paused' | 'stopped';

/** `inline`: the person on a steer step (the DS Avatar at 24). */
interface AiThinkingPerson {
  name?: string;
  /** Photo URL. */
  src?: string;
  /** A built-in persona photo. */
  persona?: PersonaId;
}
/** `default`: a toggle over a compact Timeline. `timeline`: the same compact
 *  Timeline rows always shown, no toggle, box or shadow. */
export type AiThinkingAppearance = 'default' | 'timeline' | 'inline';

/** `inline`: a source a step reads, as a chip with its app tile. */
export interface AiThinkingSource {
  key: string;
  name: ReactNode;
  /** The app, as a Logo tile. */
  app?: LogoName;
  /** After the name ("1,284 events"). */
  meta?: ReactNode;
  /** A letter tile for a source without a logo (a site on the open web). */
  monogram?: string;
  /** Or a quiet icon (name or definition) in place of a tile, e.g. `search` for a query. */
  icon?: IconSource;
  /** Not reached yet inside the active step: it stays grey until it is (a site still to read). */
  pending?: boolean;
}

/** One reasoning step. */
export interface AiThinkingStep {
  key: string;
  text: ReactNode;
  /** Default `done`. */
  state?: AiThinkingStepState;
  /** Detail under the step, e.g. what was read or found. */
  detail?: ReactNode;
  /** Small chip after the step text, e.g. where it searched ("Drive"). */
  tag?: ReactNode;
  /** `inline` only: the sources it reads, as chips that light up, one after
   *  another, once the step is reached. */
  sources?: AiThinkingSource[];
  /** `inline` only: a steer step. The person's avatar sits on the rail in
   *  place of the dot, `text` is their words (quoted) and `detail` says where
   *  it landed ("You, at refund 5 · applied to the rest"). */
  person?: AiThinkingPerson;
}

export interface AiThinkingProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  status: AiThinkingStatus;
  /** Default `default`. `inline`: one short line for an answer header (the
   *  phase replacing the last in place, the seconds after it), then "Thought
   *  for N seconds" with a chevron over the steps. */
  appearance?: AiThinkingAppearance;
  /** The live line while working ("Checking approval thresholds…"). Default `general.aiThinking.thinking` ("Thinking…"). */
  label?: ReactNode;
  /** Heading once done. Default `general.aiThinking.thoughtForOther` ("Thought for N seconds", with `seconds`) or `general.aiThinking.thought` ("Thought"). */
  summary?: ReactNode;
  /** How long it took, for the default summary. `inline`: also the seconds
   *  shown after the phase while working. */
  seconds?: number;
  /** The reasoning steps, shown when expanded. */
  steps?: AiThinkingStep[];
  /** Controlled expanded state. */
  open?: boolean;
  /** Uncontrolled initial expanded state. Default false. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Announced once when `status` becomes `done`. Default `general.aiThinking.doneThinking` ("Done thinking"). */
  doneText?: string;
  /** `inline` only: after the seconds on the line, e.g. the stack of site
   *  tiles a web search fills in (decorative). */
  after?: ReactNode;
}

/* Steps draw on Timeline's compact state list: done / working / upcoming /
   error map to its progress states (a tick, an hourglass, an empty node, a
   cross), with the status text read first (the glyph alone is not announced). */
const STEP_STATE: Record<AiThinkingStepState, TimelineProgressState> = {
  done: 'success',
  active: 'in-progress',
  pending: 'default',
  error: 'error',
  paused: 'default',
  stopped: 'default',
};
/* The inline list marks each step with the same check-circle family as the rows above. */
/** The glyph of a step's node: the same set the Timeline rows draw (inline steps look like the other appearances). */
/* An upcoming step is an empty node (no dotted ring); a paused one shows the pause mark. */
const GLYPH: Record<AiThinkingStepState, IconDefinition | undefined> = {
  done: iconTimelineTick,
  active: iconTimelineHourglass,
  pending: undefined,
  error: iconTimelineCancel,
  paused: iconPause,
  stopped: iconStop,
};
const STEP_STATUS = {
  done: 'common.done',
  active: 'general.aiThinking.stepActive',
  pending: 'general.aiThinking.stepPending',
  error: 'general.aiThinking.stepError',
  paused: 'general.aiThinking.stepPaused',
  stopped: 'general.aiThinking.stepStopped',
} as const satisfies Record<AiThinkingStepState, OrvainMessageKey>;

/** The live line is announced at most this often. */
const ANNOUNCE_GAP_MS = 2000;

/**
 * AiThinking — the assistant's reasoning steps behind a collapsible toggle.
 * It shows a shimmering live line while it works, "Thought for N seconds" when
 * done, and the steps (a compact Timeline state list) when expanded. Only one polite status speaks:
 * the live line at most every 2 seconds (skipping repeats), then "Done
 * thinking" once.
 */
export const AiThinking = forwardRef<HTMLDivElement, AiThinkingProps>(
  (
    {
      status,
      appearance = 'default',
      label,
      summary,
      seconds,
      steps = [],
      open: openProp,
      defaultOpen = false,
      onOpenChange,
      doneText: doneTextProp,
      after,
      className,
      ...rest
    },
    ref,
  ) => {
    const t = useMessages(enCommon, enGeneralAiThinking);
    const doneText = doneTextProp ?? t('general.aiThinking.doneThinking');
    const thinking = t('general.aiThinking.thinking');
    const [open, setOpen] = useControllableState({
      value: openProp,
      defaultValue: defaultOpen,
      onChange: onOpenChange,
      name: 'AiThinking open',
    });
    const listId = `${useId()}-steps`;
    const working = status === 'working';

    // ── One polite status: the live line (throttled, no repeats), then
    // "Done thinking" once when work ends. A rich label reads "Thinking…". ──
    const liveText = working ? (typeof label === 'string' ? label : thinking) : '';
    const [announcement, setAnnouncement] = useState('');
    const lastAt = useRef(0);
    useEffect(() => {
      if (!liveText || liveText === announcement) return undefined;
      const wait = Math.max(0, lastAt.current + ANNOUNCE_GAP_MS - Date.now());
      const timer = setTimeout(() => {
        lastAt.current = Date.now();
        setAnnouncement(liveText);
      }, wait);
      return () => clearTimeout(timer);
    }, [liveText, announcement]);
    const prevStatus = useRef(status);
    useEffect(() => {
      const was = prevStatus.current;
      prevStatus.current = status;
      if (status === 'done' && was === 'working') setAnnouncement(doneText);
    }, [status, doneText]);

    const heading = working
      ? <AiShimmerText>{label ?? thinking}</AiShimmerText>
      : summary ?? (seconds != null ? t(seconds === 1 ? 'general.aiThinking.thoughtForOne' : 'general.aiThinking.thoughtForOther', { count: seconds }) : t('general.aiThinking.thought'));
    const statusMark = <StatusIcon status={working ? 'running' : status === 'error' ? 'failed' : 'done'} aria-hidden="true" />;

    const items: TimelineItem[] = steps.map((step) => {
      const state = step.state ?? 'done';
      return {
        key: step.key,
        state: STEP_STATE[state],
        statusLabel: t(STEP_STATUS[state]),
        title: step.text,
        ...(step.tag != null ? { tag: step.tag } : {}),
        ...(step.detail != null ? { content: step.detail } : {}),
      };
    });

    if (appearance === 'inline') {
      const phase = working ? (label ?? steps.find((step) => step.state === 'active')?.text ?? thinking) : heading;
      const phaseKey = typeof phase === 'string' ? phase : working ? 'working' : 'done';
      const canOpen = steps.length > 0;
      return (
        <div
          ref={ref}
          className={clsx(styles.root, className)}
          data-status={status}
          data-appearance="inline"
          data-open={(open && canOpen) || undefined}
          {...rest}
        >
          <FlatButton
            className={styles.inline}
            variant="quiet"
            intent="neutral"
            size="2xs"
            pill
            inherit
            leftIcon={false}
            rightIcon={false}
            chevron={canOpen && (!working || open)}
            {...(canOpen ? { expanded: open } : {})}
            aria-controls={canOpen ? listId : undefined}
            onClick={canOpen ? () => setOpen(!open) : undefined}
          >
            <span className={styles.inlineBody}>
              <span key={phaseKey} className={styles.phase}>
                {working ? <AiShimmerText>{phase}</AiShimmerText> : phase}
              </span>
              {working && seconds != null && <Text as="span" variant="caption" tone="muted" numeric className={styles.seconds}><AnimatedNumber value={seconds} format={(v) => `${Math.round(v)}s`} /></Text>}
              {after != null && (
                <span className={styles.after} aria-hidden="true">
                  {after}
                </span>
              )}
            </span>
          </FlatButton>
          <VisuallyHidden live>
            {announcement}
          </VisuallyHidden>
          {steps.length > 0 && (
            <Fold open={open} fade id={listId} className={styles.fold}>
              <ol className={styles.list}>
                {steps.map((step) => {
                  const state = step.state ?? 'done';
                  const who = step.person;
                  if (who) {
                    return (
                      <li key={step.key} className={styles.item} data-kind="steer">
                        <span className={styles.who} aria-hidden="true">
                          <Avatar
                            size={24}
                            variant={who.src || who.persona ? 'imageWithBg' : 'text'}
                            {...(who.persona ? { persona: who.persona } : {})}
                            {...(who.name ? { name: who.name } : {})}
                            {...(who.src ? { src: who.src } : {})}
                          />
                        </span>
                        <Stack gap={6}>
                          <span className={styles.quote}>
                            <VisuallyHidden>{t('general.aiThinking.steer')}: </VisuallyHidden>
                            {step.text}
                          </span>
                          {step.detail != null && <Text as="span" variant="caption" tone="muted" className={styles.quoteMeta}>{step.detail}</Text>}
                        </Stack>
                      </li>
                    );
                  }
                  return (
                    <li key={step.key} className={styles.item} data-state={state}>
                      <span className={styles.marker} aria-hidden="true">
                        {state === 'active'
                          ? <TimelineStatusIcon size="sm" state="default"><SpinnerInline type="arc" size={12} tone="brand" aria-hidden="true" /></TimelineStatusIcon>
                          : <TimelineStatusIcon size="sm" state="default" icon={GLYPH[state]} />}
                      </span>
                      <Stack gap={6}>
                        <span>
                          <VisuallyHidden>{t(STEP_STATUS[state])}: </VisuallyHidden>
                          {state === 'active' ? <AiShimmerText>{step.text}</AiShimmerText> : step.text}
                        </span>
                        {step.sources && step.sources.length > 0 && (
                          <span className={styles.sources}>
                            {step.sources.map((src, i) => (
                              <Tag
                                key={src.key}
                                style={{ '--ai-thinking-i': i } as CSSProperties}
                                size="sm"
                                title={typeof src.name === 'string' ? (typeof src.meta === 'string' || typeof src.meta === 'number' ? `${src.name} ${src.meta}` : src.name) : undefined}
                                {...(src.app || src.monogram ? { avatar: <SourceTile app={src.app} monogram={src.monogram} size="xs" /> } : src.icon ? { leading: <IconBase icon={src.icon} size="sm" aria-hidden="true" /> } : {})}
                                {...(src.meta != null ? { count: src.meta } : {})}
                              >
                                {src.name}
                              </Tag>
                            ))}
                          </span>
                        )}
                        {step.detail != null && <span>{step.detail}</span>}
                      </Stack>
                    </li>
                  );
                })}
              </ol>
            </Fold>
          )}
        </div>
      );
    }

    if (appearance === 'timeline') {
      // The same step rows as the toggle, always shown. Without steps the live line (or the summary) is the one step.
      const rows: AiThinkingStep[] = steps.length
        ? steps
        : [{ key: 'status', text: heading, state: working ? 'active' : status === 'error' ? 'error' : 'done' }];
      const rowItems: TimelineItem[] = rows.map((step) => {
        const state = step.state ?? 'done';
        return {
          key: step.key,
          state: STEP_STATE[state],
          statusLabel: t(STEP_STATUS[state]),
          title: state === 'active' && steps.length > 0 ? <AiShimmerText>{step.text}</AiShimmerText> : step.text,
          ...(step.tag != null ? { tag: step.tag } : {}),
          ...(step.detail != null ? { content: step.detail } : {}),
        };
      });
      return (
        <div
          ref={ref}
          className={clsx(styles.root, className)}
          data-status={status}
          data-appearance="timeline"
          {...rest}
        >
          <Timeline className={styles.steps} variant="dot" size="sm" tone="quiet" items={rowItems} />
          <VisuallyHidden live>
            {announcement}
          </VisuallyHidden>
        </div>
      );
    }

    return (
      <div
        ref={ref}
        className={clsx(styles.root, className)}
        data-status={status}
        data-open={open || undefined}
        {...rest}
      >
        <FlatButton
          className={styles.toggle}
          variant="tertiary"
          intent="neutral"
          size="xs"
          pill
          swapLeftIcon={<span className={styles.statusIcon}>{statusMark}</span>}
          chevron
          expanded={open}
          aria-controls={listId}
          onClick={() => setOpen(!open)}
        >
          {heading}
        </FlatButton>
        <VisuallyHidden live>
          {announcement}
        </VisuallyHidden>
        <Timeline id={listId} className={styles.steps} variant="dot" size="sm" tone="quiet" items={items} hidden={!open} />
      </div>
    );
  },
);
AiThinking.displayName = 'AiThinking';
