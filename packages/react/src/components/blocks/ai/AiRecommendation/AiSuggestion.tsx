import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { iconChevronLeft, iconChevronRight, iconClose } from '@orvain/icons';
import { enGeneralAiSuggestion } from '@orvain/utils';
import type { LogoName } from '@orvain/assets';
import { useMessages } from '../../../../internal/useMessages';
import { AiMark } from '../../../AiMark';
import { AiShimmerText } from '../../../AiShimmerText';
import { Logo } from '../../../Asset';
import { Badge } from '../../../Badge';
import { FlatButton } from '../../../FlatButton';
import { IconButton } from '../../../IconButton';
import { IconBase } from '../../../Icon/IconBase';
import { StatusIcon } from '../../../StatusIcon';
import { Text } from '../../../Text';
import styles from '@orvain/styles/components/blocks/ai/AiRecommendation/AiSuggestion.module.css';

/** `on`: it was done (a green check on the app tile). `snoozed`: it comes back later. */
export type AiSuggestionReceiptTone = 'on' | 'snoozed';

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

export interface AiSuggestionProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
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
  /** The receipt's buttons (Undo, Open, Next). */
  receiptActions?: ReactNode;
  /** Under the receipt's detail (an outcome strip). */
  receiptExtra?: ReactNode;
}

/**
 * AiSuggestion — a proactive suggestion, in one light card. A header (the
 * Rising star, "Suggestion", the app's tile and name, a "1 of 3" stepper, ×),
 * a title that names the action, one sentence of why with the deciding fact
 * in bold, the evidence and its basis, then Not now, a secondary action and
 * the ink action. Answered, the body folds to a receipt row: the app tile
 * with a check (or a pause when snoozed), what is now true and what happens
 * next, with Undo. Used by AiRecommendation, and wherever a block suggests
 * one thing to do (a budget, a cost, an autonomy level).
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
      className,
      ...rest
    },
    ref,
  ) => {
    const t = useMessages(enGeneralAiSuggestion);
    const stepper = index != null && total != null && total > 1;
    return (
      <div ref={ref} className={clsx(styles.root, className)} data-answered={receipt ? receipt.tone : undefined} data-busy={busy ? '' : undefined} {...rest}>
        <div className={styles.head}>
          <AiMark appearance="star" size="xs" state={busy ? 'thinking' : receipt?.tone === 'on' ? 'done' : 'idle'} />
          <Text as="span" size={12} weight="semiBold" leading="inherit" tone="inherit" family="inherit" className={styles.kicker}>{label ?? t('general.aiSuggestion.label')}</Text>
          {(app || source) && (
            <Text as="span" size={12} weight="inherit" leading="inherit" tone="inherit" family="inherit" className={styles.source}>
              {app && <Logo name={app} appearance="tile" tileSize="xs" />}
              {source}
            </Text>
          )}
          <span className={styles.headEnd}>
            {stepper && (
              <Text as="span" size={12} weight="inherit" leading="inherit" tone="inherit" family="inherit" numeric className={styles.stepper}>
                <IconButton
                  look="tertiary"
                  intent="neutral"
                  size="2xs"
                  aria-label={t('general.aiSuggestion.prev')}
                  disabled={!onPrev || index! <= 1}
                  onClick={onPrev}
                >
                  <IconBase icon={iconChevronLeft} size={14} aria-hidden="true" />
                </IconButton>
                <span className={styles.count} aria-live="polite">
                  {t('general.aiSuggestion.of', { index: index!, total: total! })}
                </span>
                <IconButton
                  look="tertiary"
                  intent="neutral"
                  size="2xs"
                  aria-label={t('general.aiSuggestion.next')}
                  disabled={!onNext || index! >= total!}
                  onClick={onNext}
                >
                  <IconBase icon={iconChevronRight} size={14} aria-hidden="true" />
                </IconButton>
              </Text>
            )}
            {onDismiss && !receipt && (
              <IconButton
                look="tertiary"
                intent="neutral"
                size="2xs"
                aria-label={t('general.aiSuggestion.dismiss')}
                onClick={onDismiss}
              >
                <IconBase icon={iconClose} size={14} aria-hidden="true" />
              </IconButton>
            )}
          </span>
        </div>

        {receipt ? (
          <div className={styles.receipt} role="status">
            <span className={styles.receiptTile}>
              {app ? <Logo name={app} appearance="tile" tileSize="md" /> : <AiMark appearance="star" size="md" />}
              <StatusIcon className={styles.pip} status={receipt.tone === 'on' ? 'done' : 'paused'} appearance="badge" />
            </span>
            <span className={styles.receiptMain}>
              {receipt.kicker != null && <Text as="span" size={12} weight="inherit" leading={16} tone="inherit" family="inherit" className={styles.receiptKicker}>{receipt.kicker}</Text>}
              <span className={styles.receiptTitle}>
                <b>{receipt.title}</b>
                {receipt.tag != null && (
                  <Badge className={styles.tag} size="2xs" intent="neutral" appearance="soft">
                    {receipt.tag}
                  </Badge>
                )}
              </span>
              {receipt.detail != null && <span className={styles.receiptDetail}>{receipt.detail}</span>}
              {receiptExtra}
            </span>
            {receiptActions != null && <span className={styles.receiptActs}>{receiptActions}</span>}
          </div>
        ) : (
          <>
            <h3 className={styles.title}>
              {title.split(' ').map((w, i) => (
                <span key={`${title}-${i}`} className={styles.word} style={{ animationDelay: `${i * 30}ms` }}>
                  {i > 0 ? ' ' : ''}
                  {w}
                </span>
              ))}
            </h3>
            {reason != null && <p className={styles.reason}>{reason}</p>}
            {children}
            {basis != null && <div className={styles.basis}>{basis}</div>}
            {extra}
            {(onNotNow || secondary != null || actionLabel != null) && (
              <div className={styles.foot}>
                {onNotNow && (
                  <FlatButton
                    className={styles.quiet}
                    variant="tertiary"
                    intent="neutral"
                    size="sm"
                    leftIcon={false}
                    rightIcon={false}
                    aria-expanded={notNowOpen ?? false}
                    onClick={onNotNow}
                  >
                    {t('general.aiSuggestion.notNow')}
                  </FlatButton>
                )}
                {secondary}
                {actionLabel != null && (
                  <FlatButton
                    className={styles.go}
                    variant="primary"
                    intent="neutral"
                    size="sm"
                    leftIcon={false}
                    rightIcon={false}
                    disabled={busy}
                    onClick={onAccept}
                  >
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
