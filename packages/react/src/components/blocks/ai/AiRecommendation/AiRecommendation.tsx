import { forwardRef, useId, useState, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { RadioCard } from '../../../RadioCard';
import { Badge } from '../../../Badge';
import { iconArrowRight, iconArrowUpRight, iconCheckCircle, iconChevronDown, iconClock, iconCloseCircle } from '@orvain/icons';
import { enGeneralAiSuggestion } from '@orvain/utils';
import type { LogoName } from '@orvain/assets';
import { useMessages } from '../../../../internal/useMessages';
import { useControllableState } from '../../../../internal/useControllableState';
import { AiSuggestion, type AiSuggestionReceipt } from './AiSuggestion';
import { AnimatedNumber } from '../../../AnimatedNumber';
import { Logo } from '../../../Asset';
import { FlatButton } from '../../../FlatButton';
import { IconBase } from '../../../Icon/IconBase';
import { Sparkline } from '../../../Sparkline';
import { AiFeedback, type AiFeedbackReason } from '../AiFeedback';
import { Divider } from '../../../Divider';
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
  onNotNowOpenChange?: (open: boolean) => void;
  /** The ink action, with the picked way. */
  onAccept?: (way: string | undefined) => void;
  /** A Not now answer. */
  onAnswer?: (answer: string) => void;
  /** The receipt's Undo. */
  onUndo?: () => void;
  /** `done`: Open in the app. */
  onOpen?: () => void;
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
      onNotNowOpenChange,
      onAccept,
      onAnswer,
      onUndo,
      onOpen,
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
    const fmt = (n: number) => Math.round(n).toLocaleString('en-GB');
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
        {...(app ? { app } : {})}
        {...(source != null ? { source } : {})}
        {...(index != null ? { index } : {})}
        {...(total != null ? { total } : {})}
        {...(onPrev ? { onPrev } : {})}
        {...(onNext ? { onNext } : {})}
        onDismiss={() => setNotNow(true)}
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
              <FlatButton variant="secondary" intent="neutral" size="xs" leftIcon={false} rightIcon={false} onClick={onUndo}>
                {t('general.aiSuggestion.undo')}
              </FlatButton>
            )}
            {status === 'done' && onOpen && (
              <FlatButton variant="secondary" intent="neutral" size="xs" leftIcon={false} swapRightIcon={<IconBase icon={iconArrowUpRight} size={12} aria-hidden="true" />} onClick={onOpen}>
                {t('general.aiSuggestion.open')}
              </FlatButton>
            )}
            {status === 'snoozed' && onNext && (
              <FlatButton variant="secondary" intent="neutral" size="xs" leftIcon={false} swapRightIcon={<IconBase icon={iconArrowRight} size={12} aria-hidden="true" />} onClick={onNext}>
                {t('general.aiSuggestion.nextOne')}
              </FlatButton>
            )}
          </>
        }
        receiptExtra={
          outcome ? (
            <span className={styles.ticks} role="img" aria-label={t('general.aiSuggestion.outcome', { done: outcome.done, total: outcome.total })}>
              {Array.from({ length: outcome.total }, (_, i) => (
                <i key={i} data-ok={i < outcome.done ? '' : undefined} style={{ transitionDelay: `${i * 70}ms` }} />
              ))}
            </span>
          ) : undefined
        }
        secondary={
          ways && ways.length > 1 ? (
            <FlatButton
              className={styles.waysBtn}
              variant="tertiary"
              intent="neutral"
              size="sm"
              leftIcon={false}
              aria-expanded={waysOpen}
              swapRightIcon={<IconBase className={styles.chev} icon={iconChevronDown} size={12} aria-hidden="true" />}
              onClick={() => setWaysOpen(!waysOpen)}
            >
              {t('general.aiSuggestion.otherWays')}
            </FlatButton>
          ) : undefined
        }
        basis={
          basis ? (
            <>
              {app && <Logo name={app} appearance="tile" tileSize="xs" className={styles.basisTile} />}
              <span>{basis.text}</span>
              {(basis.months || basis.pattern) && <Divider orientation="dot" className={styles.dot} />}
              {basis.months && (
                <span className={styles.months} aria-hidden="true">
                  {basis.months.map((m, i) => (
                    <i key={i} style={{ blockSize: `${Math.max(0.25, m / Math.max(...basis.months!)) * 100}%` }} />
                  ))}
                </span>
              )}
              {basis.pattern != null && <span>{bold(basis.pattern)}</span>}
            </>
          ) : undefined
        }
        extra={
          waysOpen && ways ? (
            <div className={styles.ways} role="radiogroup" aria-label={t('general.aiSuggestion.ways')}>
              {ways.map((w) => (
                <RadioCard
                  key={w.key}
                  appearance="row"
                  radioPlacement="start"
                  className={styles.way}
                  name={waysName}
                  value={w.key}
                  checked={w.key === way}
                  onCheckedChange={(on) => {
                    if (on) setWay(w.key);
                  }}
                  label={
                    <>
                      {w.title}
                      {w.suggested && (
                        <Badge className={styles.suggested} size="2xs" intent="neutral" appearance="outlineColored">
                          {t('general.aiSuggestion.suggested')}
                        </Badge>
                      )}
                    </>
                  }
                  description={w.detail}
                  trailing={
                    <span className={styles.wayValue}>
                      <b>
                        {unit}
                        {fmt(w.value)}
                      </b>
                      {w.valueLabel != null && <span>{w.valueLabel}</span>}
                    </span>
                  }
                >
                  <span className={styles.strip} aria-hidden="true">
                    {Array.from({ length: n }, (_, i) => (
                      <i key={i} data-lit={w.schedule.includes(i) ? '' : undefined} />
                    ))}
                  </span>
                </RadioCard>
              ))}
            </div>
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
            <span className={styles.number}>
              {unit != null && <i>{unit}</i>}
              <AnimatedNumber value={shownValue} format={fmt} />
            </span>
            {valueCaption != null && <span className={styles.numberCaption}>{valueCaption}</span>}
          </div>
          <div className={styles.chart}>
            <Sparkline
              className={styles.bars}
              type="bars"
              data={chart.data}
              lit={shownLit}
              color="var(--orvain-color-content-primary)"
              height={64}
              onActiveChange={setActive}
            />
            {chart.ticks && (
              <span className={styles.axis} aria-hidden="true">
                {chart.ticks.map((tk) => (
                  <span
                    key={tk.at}
                    style={tk.at >= n - 1 ? { insetInlineEnd: 0 } : { insetInlineStart: `${(tk.at / n) * 100}%` }}
                  >
                    {tk.label}
                  </span>
                ))}
              </span>
            )}
          </div>
          <p className={styles.caption} aria-live="polite">
            {active != null && chart.reads?.[active] != null ? bold(chart.reads[active]!) : chart.caption}
          </p>
        </div>
      </AiSuggestion>
    );
  },
);
AiRecommendation.displayName = 'AiRecommendation';
