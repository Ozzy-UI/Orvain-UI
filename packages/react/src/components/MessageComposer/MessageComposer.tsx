import {
  forwardRef,
  useCallback,
  useId,
  useRef,
  type ChangeEvent,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
  type TextareaHTMLAttributes,
} from 'react';
import { clsx } from 'clsx';
import { useControllableState } from '../../internal/useControllableState';
import type { IconProps } from '../Icon';
import { IconBase } from '../Icon/IconBase';
import { iconArrowUp, iconClose, iconPaperclip, iconReplyArrow } from '@orvain/icons';
import type { IconSource } from '@orvain/icons';
import { FileTypeIcon } from '../FileTypeIcon';
import { IconButton } from '../IconButton';
import { Tag } from '../Tag';
import { useIsomorphicLayoutEffect } from '../../internal/useIsomorphicLayoutEffect';
import { hasTokens, TokenMirror } from '../../internal/TokenMirror';
import styles from '@orvain/styles/components/MessageComposer/MessageComposer.module.css';
import { enCommon, enGeneralChatBubble, enGeneralMessageComposer, enGeneralShared } from '@orvain/utils';
import { useMessages } from '../../internal/useMessages';

/** The message a reply answers: shown in the strip above the text. */
export interface MessageComposerReply {
  /** Who wrote it ("Michael"), in bold. */
  name: string;
  /** What it said; one line, cut with an ellipsis. */
  text: string;
}

/** A file attached to the message, shown as a chip. */
export interface MessageComposerFile {
  /** Stable identity (used as React key). Falls back to name. */
  id?: string | number;
  /** File name on the chip. */
  name: string;
}

/** The box grows from one line to 140px, then scrolls, on a grey tray with attach, a status line,
 *  a counter and send; a reply strip and file chips sit inside the box. Enter sends, Shift+Enter
 *  adds a line. */
export interface MessageComposerProps
  extends Omit<
    TextareaHTMLAttributes<HTMLTextAreaElement>,
    'children' | 'onChange' | 'onSubmit' | 'rows' | 'cols'
  > {
  /** The message this one answers, in a strip above the text. */
  replyTo?: MessageComposerReply;
  /** Called by the strip's × (the strip is removed by the host). Without it the strip has no ×. */
  onCancelReply?: () => void;
  /** Files attached to the message, as chips inside the box. */
  files?: MessageComposerFile[];
  /** Called with the file whose chip × was pressed, or by Backspace in an empty field (the last file). */
  onRemoveFile?: (file: MessageComposerFile) => void;
  /** The line between attach and send ("Replying in <b>#launch-crew</b>"). */
  status?: ReactNode;
  /** Shows the `length / maxLength` counter (needs `maxLength`). Unset: only from 90% of the limit. */
  showCounter?: boolean;
  /** Disabled state — locks the field and every action. */
  disabled?: boolean;
  /** Controlled value. */
  value?: string;
  /** Uncontrolled default. */
  defaultValue?: string;
  /** Notified on every keystroke with the new value. */
  onValueChange?: (value: string) => void;
  /** Fired on send-button click or Enter (without Shift) when there is content. */
  onSubmit?: (value: string) => void;
  /** Click handler for the attach button. */
  onActionClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  /** Aria label for the attach button (icon-only — REQUIRED). */
  actionLabel?: string;
  /** Aria label for the send button. */
  submitLabel?: string;
  /** Override the attach icon (default paperclip). */
  actionIcon?: IconSource;
  /** Names to tint in brand blue when written as `@Name` in the text
   *  (orvain.dev "Tagging composer", design-approved). Drawn by a mirror
   *  layer behind the transparent-text textarea; unset = plain textarea. */
  mentions?: string[];
  /** Enter (without Shift) sends when there is text. Set false to keep Enter
   *  for new lines and send from a button only. Default true. */
  submitOnEnter?: boolean;
  /** Overrides forwarded to the attach `<Icon>`.
   *  @example <MessageComposer iconProps={{ size: 32, strokeWidth: 2 }} /> */
  iconProps?: Partial<IconProps>;
}

export const MessageComposer = forwardRef<HTMLTextAreaElement, MessageComposerProps>(
  (
    {
      replyTo,
      onCancelReply,
      files,
      onRemoveFile,
      status,
      showCounter,
      maxLength,
      disabled = false,
      value,
      defaultValue,
      placeholder: placeholderProp,
      onValueChange,
      onSubmit,
      onActionClick,
      actionLabel: actionLabelProp,
      submitLabel: submitLabelProp,
      actionIcon = iconPaperclip,
      mentions,
      submitOnEnter = true,
      id,
      className,
      onKeyDown,
      iconProps,
      ...rest
    },
    ref,
  ) => {
    const t = useMessages(enCommon, enGeneralChatBubble, enGeneralMessageComposer, enGeneralShared);
    const placeholder = placeholderProp ?? t('general.messageComposer.placeholder');
    const actionLabel = actionLabelProp ?? t('general.messageComposer.addAttachment');
    const submitLabel = submitLabelProp ?? t('general.shared.sendMessage');
    const generatedId = useId();
    const inputId = id ?? `${generatedId}-ta2`;

    const [currentValue, setCurrentValue, isControlled] = useControllableState({
      value,
      defaultValue: defaultValue ?? '',
      onChange: onValueChange,
      name: 'MessageComposer value',
    });
    const hasValue = currentValue.length > 0;
    const hasFiles = (files?.length ?? 0) > 0;
    /** Send needs text or a file. */
    const canSend = hasValue || hasFiles;

    /* Auto-grow — measure scrollHeight, clamp to the field's CSS max-height. */
    const innerRef = useRef<HTMLTextAreaElement | null>(null);
    const setRefs = useCallback(
      (el: HTMLTextAreaElement | null) => {
        innerRef.current = el;
        if (typeof ref === 'function') ref(el);
        else if (ref) (ref as React.MutableRefObject<HTMLTextAreaElement | null>).current = el;
      },
      [ref],
    );

    useIsomorphicLayoutEffect(() => {
      const el = innerRef.current;
      if (!el) return;
      el.style.height = 'auto';
      const maxH = parseFloat(window.getComputedStyle(el).maxHeight);
      el.style.height = `${Number.isFinite(maxH) ? Math.min(el.scrollHeight, maxH) : el.scrollHeight}px`;
    }, [currentValue]);

    const handleChange = useCallback(
      (e: ChangeEvent<HTMLTextAreaElement>) => setCurrentValue(e.target.value),
      [setCurrentValue],
    );

    /** The box is taller than the text line: a click on its padding
     *  should still focus the textarea, like Input. */
    const handleBoxPointerDown = (e: PointerEvent<HTMLDivElement>) => {
      const target = e.target as HTMLElement;
      if (disabled || target === innerRef.current || target.closest('button, a')) return;
      e.preventDefault();
      innerRef.current?.focus();
    };

    const handleKeyDown = useCallback(
      (e: KeyboardEvent<HTMLTextAreaElement>) => {
        if (submitOnEnter && e.key === 'Enter' && !e.shiftKey && canSend && !disabled) {
          e.preventDefault();
          onSubmit?.(currentValue);
        }
        // Backspace in an empty field takes the last file chip back.
        if (e.key === 'Backspace' && !hasValue && files && files.length > 0 && !disabled) {
          e.preventDefault();
          onRemoveFile?.(files[files.length - 1]!);
        }
        onKeyDown?.(e);
      },
      [canSend, currentValue, disabled, files, hasValue, onKeyDown, onRemoveFile, onSubmit, submitOnEnter],
    );

    const handleSubmitClick = useCallback(() => {
      if (!canSend || disabled) return;
      onSubmit?.(currentValue);
    }, [canSend, currentValue, disabled, onSubmit]);

    const hasMentions = hasTokens(mentions);
    const counterShown = maxLength != null && (showCounter ?? currentValue.length >= maxLength * 0.9);

    return (
      <div
        className={clsx(styles.trayRoot, disabled && styles.trayDisabled, className)}
        data-disabled={disabled || undefined}
        data-state={disabled ? 'disabled' : hasValue ? 'typing' : 'default'}
      >
        <div className={styles.trayBox} onPointerDown={handleBoxPointerDown}>
          {replyTo && (
            <div className={styles.trayReply}>
              <IconBase icon={iconReplyArrow} size={14} aria-hidden="true" />
              <span className={styles.trayReplyText}>
                {t('general.chatBubble.replyingTo')} <b>{replyTo.name}</b>: {replyTo.text}
              </span>
              {onCancelReply && (
                <IconButton
                  size={20}
                  shape="round"
                  icon={iconClose}
                  aria-label={t('general.chatBubble.cancelReply')}
                  onClick={onCancelReply}
                  disabled={disabled}
                />
              )}
            </div>
          )}
          {hasFiles && (
            <ul className={styles.trayFiles} aria-label={t('general.chatBubble.attached')}>
              {files!.map((file) => (
                <li key={file.id ?? file.name}>
                  <Tag
                    variant="soft"
                    shape="rounded"
                    leading={<FileTypeIcon type={file.name} size={16} radius={4} />}
                    dismissible
                    disabled={disabled}
                    onDismiss={() => onRemoveFile?.(file)}
                  >
                    {file.name}
                  </Tag>
                </li>
              ))}
            </ul>
          )}
          <TokenMirror
            text={currentValue}
            tokens={mentions}
            wrapClassName={styles.mentionWrap}
            mirrorClassName={clsx(styles.trayText, styles.mentionMirror)}
            tokenClassName={styles.mention}
          >
            <textarea
              ref={setRefs}
              id={inputId}
              className={clsx(styles.trayText, hasMentions && styles.mentionInput)}
              aria-label={t('general.messageComposer.message')}
              placeholder={placeholder}
              disabled={disabled}
              {...(maxLength != null ? { maxLength } : {})}
              value={isControlled ? value : undefined}
              defaultValue={isControlled ? undefined : defaultValue}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              rows={1}
              {...rest}
            />
          </TokenMirror>
        </div>
        <div className={styles.trayBar}>
          <IconButton size={36} aria-label={actionLabel} onClick={onActionClick} disabled={disabled}>
            <IconBase icon={actionIcon} size={16} aria-hidden="true" {...iconProps} />
          </IconButton>
          {status != null && <span className={styles.trayDivider} aria-hidden="true" />}
          <span className={styles.trayStatus}>{status}</span>
          {counterShown && (
            <span className={clsx(styles.trayCounter, currentValue.length >= maxLength! && styles.trayCounterFull)}>
              {currentValue.length} / {maxLength}
            </span>
          )}
          <IconButton
            look="primary"
            shape="round"
            size={36}
            aria-label={submitLabel}
            onClick={handleSubmitClick}
            disabled={disabled || !canSend}
          >
            <IconBase icon={iconArrowUp} size={16} aria-hidden="true" />
          </IconButton>
        </div>
      </div>
    );
  },
);

MessageComposer.displayName = 'MessageComposer';
