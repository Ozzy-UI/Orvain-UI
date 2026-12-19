import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { ChatMessage } from '../../../ChatMessage';
import type { AvatarProps } from '../../../Avatar';
import { VisuallyHidden } from '../../../VisuallyHidden';
import styles from '@orvain/styles/components/blocks/ai/AiChatTurn/AiChatTurn.module.css';

export interface AiChatTurnProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Your question: the text of the ask bubble. Leave it out for an answer with no question (a greeting). */
  ask?: ReactNode;
  /** Your avatar on the ask bubble. */
  askAvatar?: Partial<AvatarProps> | undefined;
  /** Read out before the question, for screen readers ("You asked: "). */
  askLabel?: string | undefined;
  /** Above the ask bubble on its right edge: a voice note, a reference file. */
  askStart?: ReactNode;
  /** The answer's head, usually an AiAnswerHead. */
  head?: ReactNode;
  /** Under the answer's body: usually AiMessageActions. */
  footer?: ReactNode;
  /** The answer is still coming: sets `aria-busy`. */
  busy?: boolean | undefined;
  /** The answer's body (AiAnswerText, an AiReveal, sources...). */
  children?: ReactNode;
}

/**
 * AiChatTurn — one turn of an assistant chat. Your question as the ask bubble
 * on the right (a DS ChatMessage), then the answer column: `head` (AiAnswerHead),
 * the body (children) and `footer` (AiMessageActions). The shell that the run,
 * tool-call, web-search and usage blocks and the three assistant blocks copy.
 */
export const AiChatTurn = forwardRef<HTMLDivElement, AiChatTurnProps>(
  ({ ask, askAvatar, askLabel, askStart, head, footer, busy, className, children, ...rest }, ref) => (
    <div ref={ref} className={clsx(styles.root, className)} aria-busy={busy || undefined} {...rest}>
      {ask != null || askStart != null ? (
        <div className={styles.question}>
          {askStart}
          {ask != null ? (
            <ChatMessage own appearance="ask" {...(askAvatar ? { avatar: askAvatar, avatarSize: 32 } : {})}>
              {askLabel ? <VisuallyHidden>{askLabel} </VisuallyHidden> : null}
              {ask}
            </ChatMessage>
          ) : null}
        </div>
      ) : null}
      <div className={styles.answer}>
        {head != null ? <div className={styles.head}>{head}</div> : null}
        {children != null ? <div className={styles.body}>{children}</div> : null}
        {footer != null ? <div className={styles.footer}>{footer}</div> : null}
      </div>
    </div>
  ),
);
AiChatTurn.displayName = 'AiChatTurn';
