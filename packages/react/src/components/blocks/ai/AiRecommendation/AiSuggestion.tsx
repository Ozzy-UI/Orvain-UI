import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { iconChevronLeft, iconChevronRight, iconClose } from '@orvain/icons';
import { enGeneralAiSuggestion, enGeneralAiPanelState } from '@orvain/utils';
import type { LogoName } from '@orvain/assets';
import { useMessages } from '../../../../internal/useMessages';
import { AiMark } from '../../../AiMark';
import { AiShimmerText } from '../../../AiShimmerText';
import { Logo } from '../../../Asset';
import { Badge } from '../../../Badge';
import { Divider } from '../../../Divider';
import { FlatButton } from '../../../FlatButton';
import { Heading } from '../../../Heading';
import { IconButton } from '../../../IconButton';
import { Text } from '../../../Text';
import { AiReceipt } from '../AiReceipt';
import { AiReveal } from '../AiReveal';
import { BlockBodyState, type BlockBodyStateName } from '../../state/BlockBodyState';
import styles from '@orvain/styles/components/blocks/ai/AiRecommendation/AiSuggestion.module.css';

/** `on`: it was done (a green tick). `snoozed`: it comes back later (a grey minus). */
type AiSuggestionReceiptTone = 'on' | 'snoozed';

/** What the card folds to once answered. */
export interface AiSuggestionReceipt {
  tone: AiSuggestionReceiptTone;
  /** The small line above ("Turned on in Stripe · just now"). */
  kicker?: ReactNode;
  /** What is now true ("Payday retries"). */
  title: ReactNode;
  /** A pill after the title ("On"). */
  tag?: ReactNode;
  /** The line under it ("23 payments queued · first retry Sat 1 Nov"). */
  detail?: ReactNode;
}

interface AiSuggestionProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** The kicker. Default "Suggestion". */
  label?: string;
  /** The app it is about: its tile after the kicker. */
  app?: LogoName;
  /** The app's name ("Stripe"). */
  source?: string;
  /** With `total`: the stepper ("1 of 3"). */
  index?: number;
  total?: number;
  onPrev?: () => void;
  onNext?: () => void;
  /** Shows the ×. */
  onDismiss?: () => void;
  /** The action, named ("Retry failed cards on payday"). It fades in word by word when it changes. */
  title: string;
  /** One sentence of why, with the deciding fact in bold. */
  reason?: ReactNode;
  /** The evidence, under the reason. */
  children?: ReactNode;
  /** Where the numbers come from, under the evidence. */
  basis?: ReactNode;
  /** Between the basis and the actions (another way to do it, a list). */
  extra?: ReactNode;
  /** The primary action's label ("Turn on payday retries"). */
  actionLabel?: string;
  onAccept?: () => void;
  /** The action is being done: its label shimmers. */
  busy?: boolean;
  /** Shows Not now; `notNowOpen` marks it pressed while its answers are open. */
  onNotNow?: () => void;
  notNowOpen?: boolean;
  /** After Not now in the footer (an "Other ways" toggle). */
  secondary?: ReactNode;
  /** Under the footer (the Not now answers). */
  after?: ReactNode;
  /** Answered: the body folds to this receipt row. */
  receipt?: AiSuggestionReceipt;
  /** The receipt's buttons (Undo, Open, Next), after the receipt line. */
  receiptActions?: ReactNode;
  /** Under the receipt's detail (an outcome strip). */
  receiptExtra?: ReactNode;
  /** Loading, nothing to show, or failed: the header stays, the body becomes the shared state. */
  state?: BlockBodyStateName;
  /** The error state's Retry. */
  onRetry?: () => void;
}

/**
 * AiSuggestion — a proactive suggestion, in one light card. A header (the
 * Rising star, "Suggestion", the app's tile and name, a "1 of 3" stepper, ×),
 * a title that names the action, one sentence of why with the deciding fact
 * in bold, the evidence and its basis, then Not now, a secondary action and
 * the ink action. Answered, the body folds to a receipt: the app tile and an
 * AiReceipt (a tick, or a minus when snoozed) with what is now true and what
 * happens next, with Undo. Used by AiRecommendation, and wherever a block
 * suggests one thing to do (a budget, a cost, an autonomy level).
 */
export const AiSuggestion = forwardRef<HTMLDivElement, AiSuggestionProps>(
  (
    {
      label,
      app,
      source,
      index,
      total,
      onPrev,
      onNext,
      onDismiss,
      title,
      reason,
      children,
      basis,
      extra,
      actionLabel,
      onAccept,
      busy,
      onNotNow,
      notNowOpen,
      secondary,
      after,
      receipt,
      receiptActions,
      receiptExtra,
      state,
      onRetry,
      className,
      ...rest
    },
    ref,
  ) => {
    const t = useMessages(enGeneralAiSuggestion, enGeneralAiPanelState);
    const stepper = index != null && total != null && total > 1;
    return (
      <div ref={ref} className={clsx(styles.root, className)} data-answered={receipt ? receipt.tone : undefined} data-busy={busy ? '' : undefined} {...rest}>
        <div className={styles.head}>
          <AiMark appearance="star" shape="round" size="xs" state={busy ? 'thinking' : receipt?.tone === 'on' ? 'done' : 'idle'} />
          <Text as="span" size={12} weight="semiBold" className={styles.kicker}>{label ?? t('general.aiSuggestion.label')}</Text>
          {(app || source) && (
            <>
              <Divider orientation="dot" />
              <Text as="span" size={12} tone="muted" className={styles.source}>
                {app && <Logo name={app} appearance="tile" tileSize="xs" />}
                {source != null && <span className={styles.sourceText}>{source}</span>}
              </Text>
            </>
          )}
          <span className={styles.headEnd}>
            {stepper && (
              <Text as="span" size={12} tone="muted" numeric className={styles.stepper}>
                <IconButton look="tertiary" intent="neutral" size="2xs" shape="round" icon={iconChevronLeft} aria-label={t('general.aiSuggestion.prev')} disabled={!onPrev || index! <= 1} onClick={onPrev} />
                <span className={styles.count} aria-live="polite">
                  {t('general.aiSuggestion.of', { index: index!, total: total! })}
                </span>
                <IconButton look="tertiary" intent="neutral" size="2xs" shape="round" icon={iconChevronRight} aria-label={t('general.aiSuggestion.next')} disabled={!onNext || index! >= total!} onClick={onNext} />
              </Text>
            )}
            {onDismiss && !receipt && <IconButton look="tertiary" intent="neutral" size="2xs" shape="round" icon={iconClose} aria-label={t('general.aiSuggestion.dismiss')} onClick={onDismiss} />}
          </span>
        </div>

        {state ? (
          <BlockBodyState state={state} {...(onRetry ? { onRetry } : {})} emptyTitle={t('general.aiPanelState.suggestionEmptyTitle')} emptyText={t('general.aiPanelState.suggestionEmptyText')} />
        ) : receipt ? (
          <div className={styles.receipt}>
            <span className={styles.receiptTile}>{app ? <Logo name={app} appearance="tile" tileSize="md" /> : <AiMark appearance="star" shape="round" size="md" />}</span>
            <span className={styles.receiptMain}>
              {receipt.kicker != null && <Text as="span" variant="caption" size={12} truncate>{receipt.kicker}</Text>}
              <AiReceipt
                tone={receipt.tone === 'on' ? 'done' : 'undone'}
                detail={receipt.detail}
                action={receiptActions}
              >
                <span className={styles.receiptTitle}>
                  {receipt.title}
                  {receipt.tag != null && (
                    <Badge size="2xs" intent="neutral" appearance="soft" pill>
                      {receipt.tag}
                    </Badge>
                  )}
                </span>
              </AiReceipt>
              {receiptExtra}
            </span>
          </div>
        ) : (
          <>
            <Heading as="h3" size={20} weight="semiBold" tracking="none" leading={28} balance className={styles.title}>
              <AiReveal key={title} text={title} />
            </Heading>
            {reason != null && (
              <Text as="p" size={14} tone="secondary" leading="normal" pretty className={styles.reason}>
                {reason}
              </Text>
            )}
            {children}
            {basis != null && (
              <Text as="div" variant="caption" size={12} className={styles.basis}>
                {basis}
              </Text>
            )}
            {extra}
            {(onNotNow || secondary != null || actionLabel != null) && (
              <div className={styles.foot}>
                {onNotNow && (
                  <FlatButton variant="tertiary" intent="neutral" size="sm" pill leftIcon={false} rightIcon={false} pressed={notNowOpen ?? false} expanded={notNowOpen ?? false} onClick={onNotNow}>
                    {t('general.aiSuggestion.notNow')}
                  </FlatButton>
                )}
                {secondary}
                {actionLabel != null && (
                  <FlatButton className={styles.go} variant="primary" intent="neutral" size="sm" pill leftIcon={false} rightIcon={false} disabled={busy} onClick={onAccept}>
                    {busy ? <AiShimmerText>{actionLabel}</AiShimmerText> : actionLabel}
                  </FlatButton>
                )}
              </div>
            )}
            {after}
          </>
        )}
      </div>
    );
  },
);
AiSuggestion.displayName = 'AiSuggestion';
