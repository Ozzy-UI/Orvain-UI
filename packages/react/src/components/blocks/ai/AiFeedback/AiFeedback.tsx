import { forwardRef, useId, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import {
  iconCheck,
  iconClock,
  iconClose,
  iconCloseCircle,
  iconFlag,
  iconLink,
  iconListBullet,
  iconMoreHorizontal,
  iconTarget,
  iconText,
  type IconSource,
} from '@orvain/icons';
import { enGeneralAiFeedback, type OrvainMessageKey } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { useControllableState } from '../../../../internal/useControllableState';
import { AiShimmerText } from '../../../AiShimmerText';
import { FlatButton } from '../../../FlatButton';
import { IconButton } from '../../../IconButton';
import { IconBase } from '../../../Icon/IconBase';
import { TextArea } from '../../../TextArea/TextArea';
import type { AiMessageFeedback } from '../AiMessageActions';
import { Text } from '../../../Text';
import { StatusIcon } from '../../../StatusIcon';
import styles from '@orvain/styles/components/blocks/ai/AiFeedback/AiFeedback.module.css';
import { Fold } from '../../../Fold';
import { VisuallyHidden } from '../../../VisuallyHidden';

/** `open`: the question and its reasons. `sending`: Send shimmers in place.
 *  `sent`: the well folds to its receipt. */
export type AiFeedbackStatus = 'open' | 'sending' | 'sent';

/** A reason pill. */
export interface AiFeedbackReason {
  key: string;
  label: string;
  /** A quiet icon (name or definition) in the pill's 14px slot; a check takes
   *  its place once picked. */
  icon?: IconSource;
  /** The note's placeholder once this reason is picked ("What has changed since?"). */
  prompt?: string;
}

/** What Send hands over. */
export interface AiFeedbackValue {
  rating: AiMessageFeedback;
  reason: string;
  note: string;
  /** The passage marked as wrong. */
  quote?: string;
}

export interface AiFeedbackProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onSubmit' | 'defaultValue'> {
  /** The thumb that was pressed: Good asks what worked (one press sends);
   *  Bad asks what went wrong and takes a note. */
  rating: AiMessageFeedback;
  /** Default `open`. */
  status?: AiFeedbackStatus;
  /** The pills. Default three for Good, six for Bad. */
  reasons?: AiFeedbackReason[];
  /** The question. Default `general.aiFeedback.questionGood` / `questionBad`. */
  question?: string;
  /** The picked reason (controlled). */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (reason: string | null) => void;
  /** The note (controlled). */
  note?: string;
  defaultNote?: string;
  onNoteChange?: (note: string) => void;
  /** The passage marked as wrong in the answer: a rose quote beside Send. */
  quote?: string | null;
  /** Shows the quote's ×. */
  onQuoteRemove?: () => void;
  /** Without a quote, a hint to select the wrong part of the answer. */
  markable?: boolean;
  /** Under the note. Default `general.aiFeedback.privacy`. */
  privacy?: string;
  /** Send (Bad) or a pill pressed (Good). */
  onSubmit?: (value: AiFeedbackValue) => void;
  /** Shows the ×. */
  onClose?: () => void;
  /** `sent`: the receipt's words. Default `general.aiFeedback.sent`. */
  receipt?: string;
  /** `sent`: after the receipt, quieter. Default the picked reason. */
  receiptMeta?: string;
  /** `sent`: shows Undo. */
  onUndo?: () => void;
  /** `sent`: one next step after Undo, e.g. an "Answer again" FlatButton. */
  action?: ReactNode;
}

const GOOD: [string, IconSource][] = [
  ['steps', iconListBullet],
  ['sources', iconLink],
  ['time', iconClock],
];
const BAD: [string, IconSource][] = [
  ['inaccurate', iconCloseCircle],
  ['outdated', iconClock],
  ['source', iconLink],
  ['offTopic', iconTarget],
  ['long', iconText],
  ['other', iconMoreHorizontal],
];

/**
 * AiFeedback — the well under AiMessageActions once a thumb is pressed. It
 * opens in place and asks one short question with flat reason pills (a quiet
 * icon that turns into a check in the same slot, so a pill never changes
 * width). Good sends on one press. Bad opens a note under the pills once a
 * reason is picked, with the passage marked as wrong and an ink Send in its
 * bottom row. Sent, the well folds to a receipt with Undo and one next step.
 */
export const AiFeedback = forwardRef<HTMLDivElement, AiFeedbackProps>(
  (
    {
      rating,
      status = 'open',
      reasons: reasonsProp,
      question,
      value: valueProp,
      defaultValue = null,
      onValueChange,
      note: noteProp,
      defaultNote = '',
      onNoteChange,
      quote,
      onQuoteRemove,
      markable,
      privacy,
      onSubmit,
      onClose,
      receipt,
      receiptMeta,
      onUndo,
      action,
      className,
      ...rest
    },
    ref,
  ) => {
    const t = useMessages(enGeneralAiFeedback);
    const uid = useId();
    const [value, setValue] = useControllableState<string | null>({ value: valueProp, defaultValue, onChange: onValueChange, name: 'AiFeedback value' });
    const [note, setNote] = useControllableState<string>({ value: noteProp, defaultValue: defaultNote, onChange: onNoteChange, name: 'AiFeedback note' });
    const good = rating === 'good';
    const reasons: AiFeedbackReason[] =
      reasonsProp ??
      (good ? GOOD : BAD).map(([key, icon]) => ({
        key,
        icon,
        label: t(`general.aiFeedback.${rating}.${key}` as OrvainMessageKey),
        ...(good ? {} : { prompt: t(`general.aiFeedback.prompt.${key}` as OrvainMessageKey) }),
      }));
    const picked = reasons.find((r) => r.key === value);
    const sending = status === 'sending';
    const send = () => {
      if (!picked || sending) return;
      onSubmit?.({ rating, reason: picked.key, note, ...(quote ? { quote } : {}) });
    };
    const pick = (key: string) => {
      if (sending) return;
      const next = value === key && !good ? null : key;
      setValue(next);
      if (good && next) onSubmit?.({ rating, reason: next, note: '' });
    };

    if (status === 'sent') {
      return (
        <div ref={ref} className={clsx(styles.root, className)} data-status="sent" data-rating={rating} {...rest}>
          <div className={styles.receipt} role="status">
            <StatusIcon className={styles.ok} status="done" appearance="badge" aria-hidden="true" />
            <span className={styles.receiptText}>
              <b>{receipt ?? t('general.aiFeedback.sent')}</b>
              {(receiptMeta ?? picked?.label) != null && <span className={styles.receiptMeta}>{receiptMeta ?? picked?.label}</span>}
            </span>
            {onUndo && (
              <FlatButton className={styles.text} variant="tertiary" intent="neutral" size="xs" leftIcon={false} rightIcon={false} onClick={onUndo}>
                {t('general.aiFeedback.undo')}
              </FlatButton>
            )}
            {action}
          </div>
        </div>
      );
    }

    const placeholder = picked?.prompt;
    return (
      <div
        ref={ref}
        role="group"
        aria-labelledby={`${uid}-q`}
        className={clsx(styles.root, className)}
        data-status={status}
        data-rating={rating}
        data-picked={picked ? '' : undefined}
        {...rest}
      >
        <div className={styles.well}>
          <div className={styles.head}>
            <span id={`${uid}-q`} className={styles.question}>
              {question ?? t(good ? 'general.aiFeedback.questionGood' : 'general.aiFeedback.questionBad')}
            </span>
            {onClose && (
              <IconButton
                className={styles.close}
                look="tertiary"
                intent="neutral"
                size="2xs"
                aria-label={t('general.aiFeedback.close')}
                onClick={onClose}
              >
                <IconBase icon={iconClose} size={14} aria-hidden="true" />
              </IconButton>
            )}
          </div>
          <div className={styles.reasons} role="group" aria-label={t('general.aiFeedback.reasons')}>
            {reasons.map((r) => (
              <FlatButton
                key={r.key}
                className={styles.reason}
                variant="secondary"
                intent="neutral"
                size="xs"
                leftIcon={false}
                rightIcon={false}
                aria-pressed={value === r.key}
                disabled={sending}
                swapLeftIcon={
                  <span className={styles.slot} aria-hidden="true">
                    {r.icon != null && <IconBase className={styles.icon} icon={r.icon} size={14} />}
                    <IconBase className={styles.check} icon={iconCheck} size={14} />
                  </span>
                }
                onClick={() => pick(r.key)}
              >
                {r.label}
              </FlatButton>
            ))}
          </div>
          {!good && (
            <Fold open={!!picked} fade className={styles.fold}>
              <TextArea
                className={styles.note}
                variant="v4"
                compact
                hideResizeHandle
                rows={1}
                aria-label={t('general.aiFeedback.note')}
                placeholder={placeholder ? `${placeholder} ${t('general.aiFeedback.optional')}` : t('general.aiFeedback.note')}
                value={note}
                state={sending ? 'readonly' : 'default'}
                onValueChange={setNote}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                    e.preventDefault();
                    send();
                  }
                }}
                toolbar={
                  <div className={styles.noteFoot}>
                    {quote ? (
                      <Text as="span" size={12} weight="inherit" leading="inherit" tone="inherit" family="inherit" className={styles.quote}>
                        <IconBase className={styles.flag} icon={iconFlag} size={13} aria-hidden="true" />
                        <VisuallyHidden>{t('general.aiFeedback.marked')}: </VisuallyHidden>
                        <span className={styles.quoteText}>“{quote}”</span>
                        {onQuoteRemove && (
                            <IconButton
                            className={styles.unmark}
                              look="tertiary"
                            intent="neutral"
                            size="2xs"
                            aria-label={t('general.aiFeedback.removeMark')}
                            onClick={onQuoteRemove}
                            >
                              <IconBase icon={iconClose} size={12} aria-hidden="true" />
                            </IconButton>
                        )}
                      </Text>
                    ) : markable ? (
                      <Text as="span" size={12} weight="inherit" leading="inherit" tone="inherit" family="inherit" className={styles.hint}>
                        <IconBase icon={iconFlag} size={13} aria-hidden="true" />
                        <span>{t('general.aiFeedback.markHint')}</span>
                      </Text>
                    ) : (
                      <span className={styles.spacer} />
                    )}
                    <FlatButton
                      className={styles.send}
                      variant="primary"
                      intent="neutral"
                      size="xs"
                      leftIcon={false}
                      rightIcon={false}
                      aria-busy={sending || undefined}
                      disabled={!picked}
                      onClick={send}
                    >
                      {sending ? <AiShimmerText className={styles.shimmer}>{t('general.aiFeedback.sending')}</AiShimmerText> : t('general.aiFeedback.send')}
                    </FlatButton>
                  </div>
                }
              />
              <Text size={12} weight="inherit" leading={16} tone="inherit" family="inherit" className={styles.privacy}>{privacy ?? t('general.aiFeedback.privacy')}</Text>
            </Fold>
          )}
        </div>
      </div>
    );
  },
);
AiFeedback.displayName = 'AiFeedback';
