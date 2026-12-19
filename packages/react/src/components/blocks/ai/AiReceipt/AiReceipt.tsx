import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { enGeneralAiFeedback } from '@orvain/utils';
import { FlatButton } from '../../../FlatButton';
import { StatusIcon } from '../../../StatusIcon';
import { Text } from '../../../Text';
import { useMessages } from '../../../../internal/useMessages';
import styles from '@orvain/styles/components/blocks/ai/AiReceipt/AiReceipt.module.css';

/** `done`: a green tick. `undone`: a grey minus (it was taken back). `error`: a red cross. */
export type AiReceiptTone = 'done' | 'undone' | 'error';

const STATUS = { done: 'done', undone: 'skipped', error: 'failed' } as const;

export interface AiReceiptProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** What happened ("Added to Sheets", "Saved as a note"). */
  children: ReactNode;
  /** After it, quieter: where, how many, why. */
  detail?: ReactNode;
  /** Default `done`. */
  tone?: AiReceiptTone | undefined;
  /** Shows an Undo pill and runs this on press. */
  onUndo?: (() => void) | undefined;
  /** Default "Undo" (`general.aiFeedback.undo`). */
  undoLabel?: string | undefined;
  /** One more action after Undo (an "Open" FlatButton pill, a link). */
  action?: ReactNode;
}

/**
 * AiReceipt — the done line after an assistant did something: a StatusIcon
 * (tick, minus or cross by `tone`), what happened, an optional quiet detail,
 * an optional Undo (FlatButton pill, small) and one more action. A polite
 * live region, so the result is announced once.
 */
export const AiReceipt = forwardRef<HTMLDivElement, AiReceiptProps>(
  ({ children, detail, tone = 'done', onUndo, undoLabel, action, className, ...rest }, ref) => {
    const t = useMessages(enGeneralAiFeedback);
    return (
      <div ref={ref} role="status" className={clsx(styles.root, className)} data-tone={tone} {...rest}>
        <StatusIcon status={STATUS[tone]} appearance="badge" aria-hidden="true" />
        <span className={styles.text}>
          <Text as="span" variant="body" size={14} weight="medium">
            {children}
          </Text>
          {detail != null && (
            <Text as="span" variant="caption" size={12}>
              {detail}
            </Text>
          )}
        </span>
        {(onUndo || action != null) && (
          <span className={styles.actions}>
            {onUndo && (
              <FlatButton variant="tertiary" intent="neutral" size="xs" pill leftIcon={false} rightIcon={false} onClick={onUndo}>
                {undoLabel ?? t('general.aiFeedback.undo')}
              </FlatButton>
            )}
            {action}
          </span>
        )}
      </div>
    );
  },
);
AiReceipt.displayName = 'AiReceipt';
