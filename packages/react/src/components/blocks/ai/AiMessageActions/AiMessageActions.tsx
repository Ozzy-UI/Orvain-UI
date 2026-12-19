import { forwardRef, useCallback, useRef, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import {
  iconCheckStraight,
  iconCopy,
  iconMoreHorizontal,
  iconRefresh,
  iconShare,
  iconThumbsDown,
  iconThumbsDownFilled,
  iconThumbsUp,
  iconThumbsUpFilled,
  type IconDefinition,
} from '@orvain/icons';
import { enCommon, enGeneralAiMessageActions, enGeneralAssistant, type OrvainMessageKey } from '@orvain/utils';
import { IconButton } from '../../../IconButton';
import { Badge } from '../../../Badge';
import { Divider } from '../../../Divider';
import { TooltipTrigger } from '../../../Tooltip';
import { DropdownMenuButton, type DropdownMenuOption } from '../../overlay/DropdownMenuButton';
import { useControllableState } from '../../../../internal/useControllableState';
import { useIsomorphicLayoutEffect } from '../../../../internal/useIsomorphicLayoutEffect';
import { useToolbarRoving } from '../../../../internal/useToolbarRoving';
import { useMessages } from '../../../../internal/useMessages';
import { useCopyDone } from '../../../../internal/useCopyDone';
import styles from '@orvain/styles/components/blocks/ai/AiMessageActions/AiMessageActions.module.css';
import { VisuallyHidden } from '../../../VisuallyHidden';

/** The built-in answer actions. */
export type AiMessageActionKey = 'copy' | 'retry' | 'good' | 'bad' | 'share';
/** The rating the person gave the answer. */
export type AiMessageFeedback = 'good' | 'bad';
/** Button scale: `2xs` 24px or `xs` 32px. */
export type AiMessageActionsSize = '2xs' | 'xs';

export interface AiMessageActionsProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'role'> {
  /** Which actions to show, in order. Default all five. */
  actions?: AiMessageActionKey[];
  /** Fires with the action pressed (after the built-in copy and rating). */
  onAction?: (key: AiMessageActionKey) => void;
  /** Text that Copy puts on the clipboard; Copy then shows "Copied". */
  copyText?: string;
  /** Controlled rating (`good` / `bad` are toggle buttons). */
  feedback?: AiMessageFeedback | null;
  /** Uncontrolled initial rating. Default none. */
  defaultFeedback?: AiMessageFeedback | null;
  onFeedbackChange?: (feedback: AiMessageFeedback | null) => void;
  /** Items of a trailing "More" menu. */
  more?: DropdownMenuOption[];
  /** Names (and tooltips) of the actions. Default `common.copy` and `general.aiMessageActions.<key>`. */
  labels?: Partial<Record<AiMessageActionKey, string>>;
  /** Name of the "More" button. Default `general.aiMessageActions.more` ("More"). */
  moreLabel?: string;
  /** Announced after Copy. Default `common.copied` ("Copied"). */
  copiedLabel?: string;
  /** Default `xs`. */
  size?: AiMessageActionsSize;
  /** A text action before the icons, e.g. an "Insert" `FlatButton`
   *  (`variant="tertiary"`, the same `size`). A hairline divider separates it
   *  from the icons; its buttons join the toolbar's arrow-key order. */
  start?: ReactNode;
  /** The answer was stopped: a soft "Stopped" pill leads the row (`startLabel` words it differently,
   *  e.g. "Stopped before answering"). Default false. */
  stopped?: boolean;
  /** The words of the leading pill. Given without `stopped`, it still shows. Default "Stopped". */
  startLabel?: string;
  /** The tone of the leading pill: `error` for an answer that failed ("Could not answer"). Default `neutral`. */
  startIntent?: 'neutral' | 'error';
  /** Once rated, the pressed thumb turns into its solid icon and the other one steps back
   *  to a faint tone, so the row reads as answered (answer feedback). */
  filled?: boolean;
}

const DEFAULT_ACTIONS: AiMessageActionKey[] = ['copy', 'retry', 'good', 'bad', 'share'];
const DEFAULT_LABELS = {
  copy: 'common.copy',
  retry: 'general.aiMessageActions.retry',
  good: 'general.aiMessageActions.good',
  bad: 'general.aiMessageActions.bad',
  share: 'general.aiMessageActions.share',
} as const satisfies Record<AiMessageActionKey, OrvainMessageKey>;
const ICONS: Record<AiMessageActionKey, IconDefinition> = {
  copy: iconCopy,
  retry: iconRefresh,
  good: iconThumbsUp,
  bad: iconThumbsDown,
  share: iconShare,
};
/** The rated thumb, drawn solid. */
const SOLID: Partial<Record<AiMessageActionKey, IconDefinition>> = { good: iconThumbsUpFilled, bad: iconThumbsDownFilled };

/**
 * AiMessageActions — the row under an answer: Copy, Try again, Good, Bad,
 * Share and an optional More menu. A `role="toolbar"` with one tab stop and
 * arrow keys; Good and Bad are toggle buttons (`aria-pressed`); Copy writes
 * `copyText` to the clipboard and says "Copied" through a polite status.
 */
export const AiMessageActions = forwardRef<HTMLDivElement, AiMessageActionsProps>(
  (
    {
      actions = DEFAULT_ACTIONS,
      onAction,
      copyText,
      feedback: feedbackProp,
      defaultFeedback = null,
      onFeedbackChange,
      more,
      labels,
      moreLabel: moreLabelProp,
      copiedLabel: copiedLabelProp,
      size = 'xs',
      start,
      stopped = false,
      startLabel,
      startIntent = 'neutral',
      filled,
      'aria-label': ariaLabelProp,
      className,
      ...rest
    },
    ref,
  ) => {
    const t = useMessages(enCommon, enGeneralAiMessageActions);
    const moreLabel = moreLabelProp ?? t('general.aiMessageActions.more');
    const copiedLabel = copiedLabelProp ?? t('common.copied');
    const ariaLabel = ariaLabelProp ?? t('general.aiMessageActions.label');
    const [feedback, setFeedback] = useControllableState<AiMessageFeedback | null>({
      value: feedbackProp,
      defaultValue: defaultFeedback,
      onChange: onFeedbackChange,
      name: 'AiMessageActions feedback',
    });
    // The tooltip says "Copied" while the tick shows, so the toolbar reads the copy state.
    const { done: copied, copy } = useCopyDone();

    const rootRef = useRef<HTMLDivElement | null>(null);
    const { reset, onKeyDown } = useToolbarRoving(rootRef);
    const setRoot = useCallback(
      (node: HTMLDivElement | null) => {
        rootRef.current = node;
        if (typeof ref === 'function') ref(node);
        else if (ref) ref.current = node;
      },
      [ref],
    );
    const tAssistant = useMessages(enGeneralAssistant);
    const badge = stopped || startLabel != null ? (startLabel ?? tAssistant('general.assistant.stopped')) : null;
    const hasStart = (start != null && start !== false) || badge != null;
    const shape = `${actions.join()}|${more?.length ?? 0}|${hasStart}`;
    useIsomorphicLayoutEffect(() => reset(), [reset, shape]);

    const press = (key: AiMessageActionKey) => {
      if (key === 'copy' && copyText != null) {
        copy(copyText);
      }
      if (key === 'good' || key === 'bad') setFeedback(feedback === key ? null : key);
      onAction?.(key);
    };

    const name = (key: AiMessageActionKey) => labels?.[key] ?? t(DEFAULT_LABELS[key]);

    return (
      <div
        ref={setRoot}
        role="toolbar"
        aria-label={ariaLabel}
        aria-orientation="horizontal"
        className={clsx(styles.root, className)}
        data-size={size}
        data-filled={filled || undefined}
        data-rated={(filled && feedback) || undefined}
        onKeyDown={onKeyDown}
        {...rest}
      >
        {hasStart && (
          <>
            <span className={styles.start}>
              {badge != null && <Badge appearance="soft" intent={startIntent} pill size="xs" label={badge} />}
              {start}
            </span>
            {actions.length > 0 || (more != null && more.length > 0) ? <Divider orientation="vertical" inset={8} /> : null}
          </>
        )}
        {actions.map((key) => {
          const toggle = key === 'good' || key === 'bad';
          const showCopied = key === 'copy' && copied;
          const solid = filled && feedback === key ? SOLID[key] : undefined;
          return (
            <TooltipTrigger key={key} content={showCopied ? copiedLabel : name(key)}>
              <IconButton
                className={styles.action}
                look="tertiary"
                intent="neutral"
                size={size}
                shape="round"
                icon={showCopied ? iconCheckStraight : (solid ?? ICONS[key])}
                aria-label={name(key)}
                {...(toggle ? { 'aria-pressed': feedback === key } : {})}
                data-action={key}
                onClick={() => press(key)}
              />
            </TooltipTrigger>
          );
        })}
        {more != null && more.length > 0 && (
          <DropdownMenuButton
            items={more}
            trigger={
              <IconButton
                className={styles.action}
                look="tertiary"
                intent="neutral"
                size={size}
                shape="round"
                icon={iconMoreHorizontal}
                aria-label={moreLabel}
              />
            }
          />
        )}
        <VisuallyHidden as="span" live>
          {copied ? copiedLabel : ''}
        </VisuallyHidden>
      </div>
    );
  },
);
AiMessageActions.displayName = 'AiMessageActions';
