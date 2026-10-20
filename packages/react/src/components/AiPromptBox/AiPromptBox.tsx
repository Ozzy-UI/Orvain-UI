import {
  forwardRef,
  useCallback,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type FocusEvent,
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
import { FlatButton } from '../FlatButton';
import { LinkButton } from '../LinkButton';
import { iconAddSquare, iconArrowUpRight, iconChevronDown, iconGlobe, iconMicrophone, iconPaperclip, iconStopCircle } from '@orvain/icons';
import { useIsomorphicLayoutEffect } from '../../internal/useIsomorphicLayoutEffect';
import styles from '@orvain/styles/components/AiPromptBox/AiPromptBox.module.css';

export interface AiPromptBoxProps
  extends Omit<
    TextareaHTMLAttributes<HTMLTextAreaElement>,
    'children' | 'onChange' | 'onSubmit' | 'rows' | 'cols'
  > {
  /** Figma "Shadow?" axis — outer container gains the Md - Strong drop stack. */
  shadow?: boolean;
  /** Disabled state — locks the field and every action. */
  disabled?: boolean;
  /** Controlled value. */
  value?: string;
  /** Uncontrolled default. */
  defaultValue?: string;
  /** Cap on auto-grow rows for the "Typing + Long" / "Epistle" state. */
  maxRows?: number;
  /** Generating/processing state — the send button shows the Figma "stop" ring. */
  generating?: boolean;
  /** Show the disabled send button greyed out (light fill, muted arrow) while the
   *  field is empty, as on orvain.dev. Default false (Figma keeps it dark). */
  muteSendWhenEmpty?: boolean;
  /** Notified on every keystroke with the new value. */
  onValueChange?: (value: string) => void;
  /** Fired on send-button click or Enter (without Shift) when there is content. */
  onSubmit?: (value: string) => void;
  /** Fired on send-button click while `generating` is true. */
  onStop?: () => void;

  /* ── Hint header (optional row at the top) ──────────────────── */

  /** Title text in the hint top row (e.g. "Please connect your account").
   *  When omitted the entire hint row is suppressed. */
  hintTitle?: ReactNode;
  /** Leading icon slot (e.g. integration logo). */
  hintIcon?: ReactNode;
  /** Label for the hint action button (e.g. "Connect account"). */
  hintActionLabel?: ReactNode;
  /** Optional href — renders the action as an anchor when set. */
  hintActionHref?: string;
  /** Click handler for the hint action button. */
  onHintActionClick?: (event: MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => void;

  /* ── Upload strip (above textarea) ──────────────────────────── */

  /** Renders an upload strip (avatar or file thumbnails) above the textarea. */
  uploads?: ReactNode;

  /* ── Footer left cluster ────────────────────────────────────── */

  /** Show the plus (add) icon button. */
  showPlus?: boolean;
  /** Show the attachment icon button. */
  showAttachment?: boolean;
  /** Show the globe (search the web) icon button. */
  showGlobe?: boolean;
  /** Label for the left model selector (e.g. "Andreno"). Hides the button when omitted. */
  modelLabel?: ReactNode;
  /** Small leading icon slot for the model selector. */
  modelIcon?: ReactNode;
  onPlusClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  onAttachmentClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  onGlobeClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  onModelClick?: (event: MouseEvent<HTMLButtonElement>) => void;

  /* ── Footer right cluster ───────────────────────────────────── */

  /** Right tertiary model selector label (e.g. "SupaMode 2.1"). Hides when omitted. */
  rightLabel?: ReactNode;
  /** Show the mic icon-only button. */
  showMic?: boolean;
  onRightModelClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  onMicClick?: (event: MouseEvent<HTMLButtonElement>) => void;

  /* ── ARIA labels (required for icon-only buttons) ───────────── */

  plusLabel?: string;
  attachmentLabel?: string;
  globeLabel?: string;
  micLabel?: string;
  submitLabel?: string;
  stopLabel?: string;
  /** Overrides forwarded to every `<Icon>` rendered by this component (9 instances).
   *  @example <AiPromptBox iconProps={{ size: 32, strokeWidth: 2 }} /> */
  iconProps?: Partial<IconProps>;
}

export const AiPromptBox = forwardRef<HTMLTextAreaElement, AiPromptBoxProps>(
  (
    {
      shadow = false,
      disabled = false,
      value,
      defaultValue,
      placeholder,
      maxRows = 8,
      generating = false,
      muteSendWhenEmpty = false,
      onValueChange,
      onSubmit,
      onStop,
      hintTitle,
      hintIcon,
      hintActionLabel,
      hintActionHref,
      onHintActionClick,
      uploads,
      showPlus = true,
      showAttachment = true,
      showGlobe = true,
      modelLabel,
      modelIcon,
      onPlusClick,
      onAttachmentClick,
      onGlobeClick,
      onModelClick,
      rightLabel,
      showMic = true,
      onRightModelClick,
      onMicClick,
      plusLabel = 'Add',
      attachmentLabel = 'Attach a file',
      globeLabel = 'Search the web',
      micLabel = 'Voice input',
      submitLabel = 'Send message',
      stopLabel = 'Stop generating',
      id,
      className,
      onKeyDown,
      onFocus,
      onBlur,
      onPointerDown,
      iconProps,
      ...rest
    },
    ref,
  ) => {
    const generatedId = useId();
    const inputId = id ?? `${generatedId}-ta3`;

    const [currentValue, setCurrentValue, isControlled] = useControllableState({
      value,
      defaultValue: defaultValue ?? '',
      onChange: onValueChange,
      name: 'AiPromptBox value',
    });
    const hasValue = currentValue.length > 0;

    /* Auto-grow textarea — clamp to (maxRows × lineHeight). */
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
      const cs = window.getComputedStyle(el);
      const lineHeight = parseFloat(cs.lineHeight) || 22;
      const maxH = lineHeight * maxRows;
      el.style.height = `${Math.min(el.scrollHeight, maxH)}px`;
    }, [currentValue, maxRows]);

    const handleChange = useCallback(
      (e: ChangeEvent<HTMLTextAreaElement>) => setCurrentValue(e.target.value),
      [setCurrentValue],
    );

    const handleKeyDown = useCallback(
      (e: KeyboardEvent<HTMLTextAreaElement>) => {
        if (
          e.key === 'Enter' &&
          !e.shiftKey &&
          hasValue &&
          !disabled &&
          !generating
        ) {
          e.preventDefault();
          onSubmit?.(currentValue);
        }
        onKeyDown?.(e);
      },
      [currentValue, disabled, generating, hasValue, onKeyDown, onSubmit],
    );

    const handleSubmitClick = useCallback(() => {
      if (disabled) return;
      if (generating) {
        onStop?.();
        return;
      }
      if (!hasValue) return;
      onSubmit?.(currentValue);
    }, [currentValue, disabled, generating, hasValue, onStop, onSubmit]);

    /**
     * Figma ships two distinct focus visuals for the textarea itself —
     * "Active" (node 4874:13384: subtle border, no ring — visually
     * identical to Default aside from the native blinking caret) and
     * "In TextArea Focus" (node 4874:13380: strong border + ring) — that
     * a plain `:focus-visible`/`:has(.textarea:focus)` can't distinguish,
     * since browsers treat text fields as focus-visible on click as well
     * as keyboard. Per product decision (see TextArea V1): Active =
     * focused via pointer AND still empty; Focused = has content, or
     * focus arrived via keyboard.
     */
    const pointerDownRef = useRef(false);
    const [isFocused, setIsFocused] = useState(false);
    const [focusedViaPointer, setFocusedViaPointer] = useState(false);

    const handlePointerDown = (e: PointerEvent<HTMLTextAreaElement>) => {
      pointerDownRef.current = true;
      onPointerDown?.(e);
    };
    const handleFocus = (e: FocusEvent<HTMLTextAreaElement>) => {
      setIsFocused(true);
      setFocusedViaPointer(pointerDownRef.current);
      pointerDownRef.current = false;
      onFocus?.(e);
    };
    const handleBlur = (e: FocusEvent<HTMLTextAreaElement>) => {
      setIsFocused(false);
      setFocusedViaPointer(false);
      onBlur?.(e);
    };

    const isActiveState = isFocused && focusedViaPointer && !hasValue;
    const isFocusedState = isFocused && !isActiveState;

    const showHint = hintTitle != null;
    const showFooterLeft =
      showPlus || showAttachment || showGlobe || modelLabel != null;
    const showFooterRight = true; /* send button always present */

    const dataState = disabled
      ? 'disabled'
      : generating
        ? 'generating'
        : uploads != null
          ? hasValue
            ? 'upload-typing'
            : 'upload-empty'
          : hasValue
            ? 'typing'
            : 'default';

    return (
      <div
        className={clsx(
          styles.root,
          shadow && styles.shadow,
          disabled && styles.disabled,
          muteSendWhenEmpty && styles.muteSend,
          className,
        )}
        aria-disabled={disabled || undefined}
        data-shadow={shadow || undefined}
        data-disabled={disabled || undefined}
        data-generating={generating || undefined}
        data-state={dataState}
        data-interaction={isActiveState ? 'active' : isFocusedState ? 'focused' : undefined}
      >
        {showHint && (
          <div className={styles.hint}>
            {hintIcon && (
              <span className={styles.hintIcon} aria-hidden="true">
                {hintIcon}
              </span>
            )}
            <p className={styles.hintTitle}>{hintTitle}</p>
            {hintActionLabel != null && (
              <LinkButton
                className={styles.hintAction ?? ''}
                intent="brand"
                defaultUnderline
                leftIcon={false}
                swapRightIcon={
                  <span className={styles.hintActionIcon}>
                    <IconBase icon={iconArrowUpRight} size={20} {...iconProps} />
                  </span>
                }
                disabled={disabled}
                {...(hintActionHref ? { href: hintActionHref } : {})}
                {...(onHintActionClick ? { onClick: onHintActionClick } : {})}
              >
                {hintActionLabel}
              </LinkButton>
            )}
          </div>
        )}

        <div className={clsx(styles.field, isFocusedState && styles.focusedRing)}>
          <div className={styles.body}>
            {uploads != null && <div className={styles.uploads}>{uploads}</div>}
            <textarea
              ref={setRefs}
              id={inputId}
              className={styles.textarea}
              placeholder={placeholder}
              disabled={disabled}
              value={isControlled ? value : undefined}
              defaultValue={isControlled ? undefined : defaultValue}
              onChange={handleChange}
              onFocus={handleFocus}
              onBlur={handleBlur}
              onPointerDown={handlePointerDown}
              onKeyDown={handleKeyDown}
              rows={1}
              {...rest}
            />
          </div>

          <hr className={styles.separator} aria-hidden="true" />

          <div className={styles.footer}>
            {showFooterLeft && (
              <div className={styles.footerLeft}>
                {showPlus && (
                  <FlatButton
                    className={styles.iconBtn}
                    variant="secondary"
                    intent="neutral"
                    size="md"
                    iconOnly
                    onClick={onPlusClick}
                    disabled={disabled}
                    aria-label={plusLabel}
                    swapSoloIcon={<IconBase icon={iconAddSquare} size={20} aria-hidden="true" {...iconProps} />}
                  />
                )}
                {showAttachment && (
                  <FlatButton
                    className={styles.iconBtn}
                    variant="secondary"
                    intent="neutral"
                    size="md"
                    iconOnly
                    onClick={onAttachmentClick}
                    disabled={disabled}
                    aria-label={attachmentLabel}
                    swapSoloIcon={<IconBase icon={iconPaperclip} size={20} aria-hidden="true" {...iconProps} />}
                  />
                )}
                {showGlobe && (
                  <FlatButton
                    className={styles.iconBtn}
                    variant="secondary"
                    intent="neutral"
                    size="md"
                    iconOnly
                    onClick={onGlobeClick}
                    disabled={disabled}
                    aria-label={globeLabel}
                    swapSoloIcon={<IconBase icon={iconGlobe} size={20} aria-hidden="true" {...iconProps} />}
                  />
                )}
                {modelLabel != null && (
                  <FlatButton
                    className={styles.modelBtn}
                    variant="secondary"
                    intent="neutral"
                    size="md"
                    leftIcon={false}
                    swapLeftIcon={modelIcon ? <span className={styles.modelIcon}>{modelIcon}</span> : null}
                    swapRightIcon={<IconBase icon={iconChevronDown} size={20} {...iconProps} />}
                    onClick={onModelClick}
                    disabled={disabled}
                  >
                    {modelLabel}
                  </FlatButton>
                )}
              </div>
            )}

            {showFooterRight && (
              <div className={styles.footerRight}>
                {rightLabel != null && (
                  <FlatButton
                    className={styles.rightModelBtn}
                    variant="tertiary"
                    intent="neutral"
                    size="md"
                    leftIcon={false}
                    swapRightIcon={<IconBase icon={iconChevronDown} size={20} {...iconProps} />}
                    onClick={onRightModelClick}
                    disabled={disabled}
                  >
                    {rightLabel}
                  </FlatButton>
                )}
                {showMic && (
                  <FlatButton
                    className={styles.micBtn}
                    variant="tertiary"
                    intent="neutral"
                    size="xs"
                    iconOnly
                    onClick={onMicClick}
                    disabled={disabled}
                    aria-label={micLabel}
                    swapSoloIcon={<IconBase icon={iconMicrophone} size={20} aria-hidden="true" {...iconProps} />}
                  />
                )}
                <FlatButton
                  className={styles.sendBtn}
                  intent="neutral"
                  size="md"
                  iconOnly
                  onClick={handleSubmitClick}
                  disabled={disabled || (!generating && !hasValue)}
                  aria-label={generating ? stopLabel : submitLabel}
                  aria-busy={generating || undefined}
                  swapSoloIcon={
                    <IconBase icon={generating ? iconStopCircle : iconArrowUpRight} size={20} aria-hidden="true" {...iconProps} />
                  }
                />
              </div>
            )}
          </div>
        </div>
      </div>
    );
  },
);

AiPromptBox.displayName = 'AiPromptBox';
