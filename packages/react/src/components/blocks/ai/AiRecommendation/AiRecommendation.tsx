import { forwardRef, useId, useState, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { RadioCard } from '../../../RadioCard';
import { Badge } from '../../../Badge';
import { Alert } from '../../../Alert';
import { iconArrowRight, iconArrowUpRight, iconCheckCircle, iconClock, iconCloseCircle } from '@orvain/icons';
import { enGeneralAiSuggestion } from '@orvain/utils';
import type { LogoName } from '@orvain/assets';
import { useMessages } from '../../../../internal/useMessages';
import { useControllableState } from '../../../../internal/useControllableState';
import { AiSuggestion, type AiSuggestionReceipt } from './AiSuggestion';
import { AnimatedNumber } from '../../../AnimatedNumber';
import { Logo } from '../../../Asset';
import { FlatButton } from '../../../FlatButton';
import { Heading } from '../../../Heading';
import { IconBase } from '../../../Icon/IconBase';
import { SegmentedProgress } from '../../../SegmentedProgress';
import { Sparkline } from '../../../Sparkline';
import { Text } from '../../../Text';
import { AiFeedback, type AiFeedbackReason } from '../AiFeedback';
import { Divider } from '../../../Divider';
import type { BlockBodyStateName } from '../../state/BlockBodyState';
import styles from '@orvain/styles/components/blocks/ai/AiRecommendation/AiRecommendation.module.css';

/** `open`: the suggestion. `busy`: the action is being done. `done`: the
 *  receipt. `snoozed`: a quiet receipt, it comes back later. */
export type AiRecommendationStatus = 'open' | 'busy' | 'done' | 'snoozed';

/** The evidence: one bar per period, the ones that matter lit. */
export interface AiRecommendationChart {
  data: number[];
  /** The bars lit in ink (e.g. the paydays). */
  lit: number[];
  /** Labels under the bars, by bar index ("1st", "15th", "31st"). */
  ticks?: { at: number; label: string }[];
  /** Under the chart, what the bars are ("Retries that went through, by day of the month"). */
  caption: string;
  /** What each bar says when pointed at; `**` marks bold ("15th · **9 of 11** retries went through"). */
  reads?: string[];
}

/** Where the idea comes from and how steady it is. */
export interface AiRecommendationBasis {
  /** "From 412 failed payments since June". */
  text: string;
  /** Tiny bars, one per month, that show the pattern held. */
  months?: number[];
  /** After them; `**` marks bold ("**3×** in each of the last 5 months"). */
  pattern?: string;
}

/** Another way to do it, in the Other ways list. */
export interface AiRecommendationWay {
  key: string;
  /** "Every 3 days". */
  title: string;
  /** "Up to 4 tries over 12 days". */
  detail?: string;
  /** Its estimate, in the big number's unit. */
  value: number;
  /** Under its value ("a month", "£720 less"). */
  valueLabel?: string;
  /** Its schedule as a strip: the periods it acts on (same indices as the chart). */
  schedule: number[];
  /** The bars it lights in the chart once picked. Default `schedule`. */
  lit?: number[];
  /** The card's title once picked ("Retry failed cards every 3 days"). */
  headline?: string;
  /** The action once picked ("Turn on 3-day retries"). */
  actionLabel?: string;
  /** The way the card suggests: a "Suggested" tag. */
  suggested?: boolean;
}

/** A week later: how it went, one tick per item. */
export interface AiRecommendationOutcome {
  done: number;
  total: number;
}

export interface AiRecommendationProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  app?: LogoName;
  source?: string;
  /** With `total`: the stepper. */
  index?: number;
  total?: number;
  onPrev?: () => void;
  onNext?: () => void;
  /** The action, named. */
  title: string;
  /** One sentence of why; `**` marks the deciding fact. */
  reason?: string;
  /** The estimate (counts when it changes). */
  value: number;
  /** Before the number, quieter ("£"). */
  unit?: string;
  /** Under the number ("a month back, estimated"). */
  valueCaption?: string;
  chart: AiRecommendationChart;
  basis?: AiRecommendationBasis;
  /** The ink action ("Turn on payday retries"). */
  actionLabel: string;
  /** Other ways to do it. The first `suggested` one (or the first) is the card's own. */
  ways?: AiRecommendationWay[];
  /** The picked way (controlled). */
  way?: string;
  defaultWay?: string;
  onWayChange?: (key: string) => void;
  /** Default `open`. */
  status?: AiRecommendationStatus;
  /** `done` / `snoozed`: what the card folds to. */
  receipt?: AiSuggestionReceipt;
  /** `done`, later: one tick per item, `done` of them green. */
  outcome?: AiRecommendationOutcome;
  /** The Not now answers. Default: remind me next week, not for us, we do this already. */
  answers?: AiFeedbackReason[];
  /** Not now's answers are open (controlled). */
  notNowOpen?: boolean;
  defaultNotNowOpen?: boolean;
  /** Other ways starts open. */
  defaultWaysOpen?: boolean;
  /** The language of the numbers ("en-GB", "ar"). Default: the page's `lang`, then the browser's. */
  locale?: string;
  onNotNowOpenChange?: (open: boolean) => void;
  /** The ink action, with the picked way. */
  onAccept?: (way: string | undefined) => void;
  /** A Not now answer. */
  onAnswer?: (answer: string) => void;
  /** The receipt's Undo. */
  onUndo?: () => void;
  /** `done`: Open in the app. */
  onOpen?: () => void;
  /** The action failed: this message shows in an error Alert above the buttons, and the action stays to try again. */
  error?: string;
  /** Loading, nothing to show, or failed: the header stays, the body becomes the shared state. */
  state?: BlockBodyStateName;
  /** The error state's Retry. */
  onRetry?: () => void;
}

/** `a **b** c` → text with the marked part bold. */
function bold(text: string): ReactNode {
  const parts = text.split('**');
  return parts.length === 1 ? text : parts.map((p, i) => (i % 2 ? <b key={i}>{p}</b> : p));
}

/**
 * AiRecommendation — a smart recommendation: the agent notices something in
 * your data and suggests one thing to do, with the evidence. An AiSuggestion
 * card with an evidence well (the estimate in large light numerals, bars with
 * the deciding ones lit in ink; pointing at a bar reads it out in the
 * caption), the basis (the source and tiny month bars), then Not now, Other
 * ways and the ink action. Other ways opens one quiet list, each way with its
 * schedule strip and its estimate; picking one rewrites the card in place.
 * Not now opens three one-press answers. Answered, it folds to a receipt,
 * and later reports how it went, one tick per item.
 */
export const AiRecommendation = forwardRef<HTMLDivElement, AiRecommendationProps>(
  (
    {
      app,
      source,
      index,
      total,
      onPrev,
      onNext,
      title,
      reason,
      value,
      unit,
      valueCaption,
      chart,
      basis,
      actionLabel,
      ways,
      way: wayProp,
      defaultWay,
      onWayChange,
      status = 'open',
      receipt,
      outcome,
      answers,
      notNowOpen: notNowProp,
      defaultNotNowOpen = false,
      defaultWaysOpen = false,
      locale,
      onNotNowOpenChange,
      onAccept,
      onAnswer,
      onUndo,
      onOpen,
      error,
      state,
      onRetry,
      className,
      ...rest
    },
    ref,
  ) => {
    const t = useMessages(enGeneralAiSuggestion);
    const own = ways?.find((w) => w.suggested) ?? ways?.[0];
    const [way, setWay] = useControllableState<string | undefined>({ value: wayProp, defaultValue: defaultWay ?? own?.key, onChange: onWayChange as (v: string | undefined) => void, name: 'AiRecommendation way' });
    const [notNow, setNotNow] = useControllableState<boolean>({ value: notNowProp, defaultValue: defaultNotNowOpen, onChange: onNotNowOpenChange, name: 'AiRecommendation notNowOpen' });
    const [waysOpen, setWaysOpen] = useState(defaultWaysOpen);
    const waysName = useId();
    const [active, setActive] = useState<number | null>(null);

    const picked = ways?.find((w) => w.key === way);
    const isOwn = !picked || picked.key === own?.key;
    const shownTitle = isOwn ? title : picked.headline ?? title;
    const shownValue = isOwn ? value : picked.value;
    const shownLit = isOwn ? chart.lit : picked.lit ?? picked.schedule;
    const shownAction = isOwn ? actionLabel : picked.actionLabel ?? actionLabel;
    const lang = locale ?? ((typeof document !== 'undefined' && document.documentElement.lang) || undefined);
    const fmt = (n: number) => Math.round(n).toLocaleString(lang);
    const reasons: AiFeedbackReason[] = answers ?? [
      { key: 'remind', label: t('general.aiSuggestion.remind'), icon: iconClock },
      { key: 'notForUs', label: t('general.aiSuggestion.notForUs'), icon: iconCloseCircle },
      { key: 'handled', label: t('general.aiSuggestion.handled'), icon: iconCheckCircle },
    ];
    const answered = status === 'done' || status === 'snoozed';
    const n = chart.data.length;

    return (
      <AiSuggestion
        ref={ref}
        className={clsx(styles.root, className)}
        {...(!state && app ? { app } : {})}
        {...(!state && source != null ? { source } : {})}
        {...(!state && index != null ? { index } : {})}
        {...(!state && total != null ? { total } : {})}
        {...(!state && onPrev ? { onPrev } : {})}
        {...(!state && onNext ? { onNext } : {})}
        onDismiss={() => setNotNow(true)}
        {...(state ? { state } : {})}
        {...(onRetry ? { onRetry } : {})}
        title={shownTitle}
        {...(reason != null ? { reason: bold(reason) } : {})}
        actionLabel={shownAction}
        busy={status === 'busy'}
        onAccept={() => onAccept?.(way)}
        onNotNow={() => setNotNow(!notNow)}
        notNowOpen={notNow}
        {...(answered && receipt ? { receipt } : {})}
        receiptActions={
          <>
            {onUndo && (
              <FlatButton variant="secondary" intent="neutral" size="xs" pill leftIcon={false} rightIcon={false} onClick={onUndo}>
                {t('general.aiSuggestion.undo')}
              </FlatButton>
            )}
            {status === 'done' && onOpen && (
              <FlatButton variant="secondary" intent="neutral" size="xs" pill leftIcon={false} swapRightIcon={<IconBase icon={iconArrowUpRight} size={12} aria-hidden="true" />} onClick={onOpen}>
                {t('general.aiSuggestion.open')}
              </FlatButton>
            )}
            {status === 'snoozed' && onNext && (
              <FlatButton variant="secondary" intent="neutral" size="xs" pill leftIcon={false} swapRightIcon={<IconBase icon={iconArrowRight} size={12} aria-hidden="true" />} onClick={onNext}>
                {t('general.aiSuggestion.nextOne')}
              </FlatButton>
            )}
          </>
        }
        receiptExtra={
          outcome ? (
            <SegmentedProgress
              className={styles.ticks}
              size="sm"
              intent="success"
              label={t('general.aiSuggestion.outcome', { done: outcome.done, total: outcome.total })}
              segments={Array.from({ length: outcome.total }, (_, i) => ({ key: `o${i}`, status: i < outcome.done ? ('done' as const) : ('pending' as const) }))}
            />
          ) : undefined
        }
        secondary={
          ways && ways.length > 1 ? (
            <FlatButton variant="tertiary" intent="neutral" size="sm" pill leftIcon={false} chevron expanded={waysOpen} onClick={() => setWaysOpen(!waysOpen)}>
              {t('general.aiSuggestion.otherWays')}
            </FlatButton>
          ) : undefined
        }
        basis={
          basis ? (
            <>
              <span className={styles.basisLead}>
                {app && <Logo name={app} appearance="tile" tileSize="xs" className={styles.basisTile} />}
                <span>{basis.text}</span>
              </span>
              {(basis.months || basis.pattern) && (
                // The dot, the month bars and the pattern wrap as one unit, so the bars never sit alone on a line.
                <span className={styles.basisTail}>
                  <span className={styles.basisMark}>
                    <Divider orientation="dot" />
                    {basis.months && (
                      <Sparkline
                        className={styles.months}
                        style={{ '--rc-months': basis.months.length } as CSSProperties}
                        type="bars"
                        data={basis.months}
                        highlight={null}
                        track={false}
                        minHeight={0}
                        color="var(--orvain-color-content-secondary)"
                      />
                    )}
                  </span>
                  {basis.pattern != null && <span className={styles.basisText}>{bold(basis.pattern)}</span>}
                </span>
              )}
            </>
          ) : undefined
        }
        extra={
          (error != null || (waysOpen && ways)) ? (
            <>
              {error != null && (
                <div className={styles.error}>
                  <Alert look="bar" intent="error" title={error} linkButton={false} dismissIcon={false} />
                </div>
              )}
              {waysOpen && ways && (
            <div className={styles.ways} role="radiogroup" aria-label={t('general.aiSuggestion.ways')}>
              {ways.map((w) => (
                <RadioCard
                  key={w.key}
                  appearance="row"
                  chosen="neutral"
                  radioPlacement="start"
                  name={waysName}
                  value={w.key}
                  checked={w.key === way}
                  onCheckedChange={(on) => {
                    if (on) setWay(w.key);
                  }}
                  label={
                    <span className={styles.wayTitle}>
                      {w.title}
                      {w.suggested && (
                        <Badge size="2xs" intent="neutral" appearance="soft" pill>
                          {t('general.aiSuggestion.suggested')}
                        </Badge>
                      )}
                    </span>
                  }
                  description={w.detail}
                  trailing={
                    <span className={styles.wayValue}>
                      <Text as="span" size={14} weight="medium" numeric>
                        {unit}
                        {fmt(w.value)}
                      </Text>
                      {w.valueLabel != null && <Text as="span" variant="caption" size={12}>{w.valueLabel}</Text>}
                    </span>
                  }
                >
                  <Sparkline
                    className={styles.strip}
                    type="bars"
                    data={Array.from({ length: n }, (_, i) => (w.schedule.includes(i) ? 1 : 0.4))}
                    lit={w.schedule}
                    highlight={null}
                    track={false}
                    minHeight={0}
                    color={w.key === way ? 'var(--orvain-color-content-primary)' : 'var(--orvain-color-content-secondary)'}
                  />
                </RadioCard>
              ))}
            </div>
              )}
            </>
          ) : undefined
        }
        after={
          notNow ? (
            <AiFeedback
              className={styles.notNow}
              rating="good"
              question={t('general.aiSuggestion.question')}
              reasons={reasons}
              privacy={t('general.aiSuggestion.privacy')}
              onSubmit={(v) => onAnswer?.(v.reason)}
              onClose={() => setNotNow(false)}
            />
          ) : undefined
        }
        {...rest}
      >
        <div className={styles.evidence}>
          <div className={styles.figure}>
            <Heading as="p" size={24} weight="medium" tracking="none" leading="none" className={styles.number}>
              {unit ? (
                <Text as="span" size="inherit" weight="regular" tone="muted" leading="inherit" family="inherit">
                  {unit}
                </Text>
              ) : null}
              <AnimatedNumber value={shownValue} format={fmt} />
            </Heading>
            {valueCaption != null && (
              <Text as="span" variant="caption" size={12} className={styles.numberCaption}>
                {valueCaption}
              </Text>
            )}
          </div>
          <div className={styles.chart}>
            <Sparkline className={styles.bars} type="bars" data={chart.data} lit={shownLit} color="var(--orvain-color-content-primary)" onActiveChange={setActive} />
            {chart.ticks && (
              <Text as="span" variant="caption" size={12} numeric className={styles.axis} aria-hidden="true">
                {chart.ticks.map((tk) => (
                  <span key={tk.at} style={tk.at >= n - 1 ? { insetInlineEnd: 0 } : { insetInlineStart: `${(tk.at / n) * 100}%` }}>
                    {tk.label}
                  </span>
                ))}
              </Text>
            )}
          </div>
          <Text as="p" variant="caption" size={12} className={styles.caption} aria-live="polite">
            {active != null && chart.reads?.[active] != null ? bold(chart.reads[active]!) : chart.caption}
          </Text>
        </div>
      </AiSuggestion>
    );
  },
);
AiRecommendation.displayName = 'AiRecommendation';
