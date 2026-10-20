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
import { iconClose, iconCursor, iconLink, iconPaperclip, iconPlus, type IconDefinition } from '@orvain/icons';
import { Avatar, type AvatarProps } from '../Avatar';
import type { IconSource } from '@orvain/icons';
import { FieldEdgeButton } from '../../internal/FieldEdgeButton';
import { FlatButton } from '../FlatButton';
import { SkeuomorphicButton } from '../SkeuomorphicButton';
import { useIsomorphicLayoutEffect } from '../../internal/useIsomorphicLayoutEffect';
import styles from '@orvain/styles/components/MessageComposer/MessageComposer.module.css';

/** A user tagged via "@" — rendered as an avatar+name chip above the field. */
export interface MessageComposerTaggedUser {
  /** Stable identity (used as React key). Falls back to name. */
  id?: string | number;
  /** Display name shown on the chip. */
  name: string;
  /** Photo URL — renders the photo variant when set. */
  avatarSrc?: string;
  /** Override the auto-derived initials when no `avatarSrc` is provided. */
  initials?: string;
  /** Substring of `name` to render in brand-blue (mirrors the @match in Figma). */
  match?: string;
  /** When provided, a trailing × dismiss button is rendered and calls this. */
  onRemove?: () => void;
  /** Overrides for this chip's 24px `<Avatar>` (e.g. a persona with its
   *  presence dot); wins over the shared `avatarProps`. */
  avatarProps?: Partial<AvatarProps>;
}

export type MessageComposerType =
  | 'actionFieldMain'
  | 'inFieldActionMain'
  | 'allInField'
  | 'actionFieldWithMain';

export interface MessageComposerProps
  extends Omit<
    TextareaHTMLAttributes<HTMLTextAreaElement>,
    'children' | 'onChange' | 'onSubmit' | 'rows' | 'cols'
  > {
  /** Figma "Type" axis — controls which buttons live where. */
  type?: MessageComposerType;
  /** Figma "Shadow?" axis — outer buttons become Skeuomorphic + field gains an md drop shadow. */
  shadow?: boolean;
  /** Disabled state — locks the field and every action. */
  disabled?: boolean;
  /** Controlled value. */
  value?: string;
  /** Uncontrolled default. */
  defaultValue?: string;
  /** Cap on auto-grow rows for the "Typing + Long" state. */
  maxRows?: number;
  /** Notified on every keystroke with the new value. */
  onValueChange?: (value: string) => void;
  /** Fires with the tagged user whose chip × was pressed (after that user's own
   *  `onRemove`). Setting it gives every chip a ×. */
  onRemoveTaggedUser?: (user: MessageComposerTaggedUser) => void;
  /** Fired on send-button click or Enter (without Shift) when there is content. */
  onSubmit?: (value: string) => void;
  /** Click handler for the leading action button (link/attachment/smiley). */
  onActionClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  /** Click handler for the trailing secondary button in actionFieldWithMain (the "+"). */
  onSecondaryActionClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  /** Click handler for the in-field link button (types 3 & 4, Figma "Icons/link"). */
  onLinkClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  /** Aria label for the leading action button (icon-only — REQUIRED). */
  actionLabel?: string;
  /** Aria label for the send button (REQUIRED for types 1 & 2). */
  submitLabel?: string;
  /** Aria label for the in-field secondary button (types 3 & 4). */
  secondaryLabel?: string;
  /** Aria label for the in-field link button (types 3 & 4). */
  linkLabel?: string;
  /** Override the leading action icon (default per type). */
  actionIcon?: IconSource;
  /** Override the in-field secondary icon (used by types 3 & 4 — default 'plus'). */
  secondaryIcon?: IconSource;
  /** Built-in "Tagging Others" — render an avatar+name chip per user above the field. */
  taggedUsers?: MessageComposerTaggedUser[];
  /** Escape hatch: replace the entire tag strip with custom JSX. Overrides `taggedUsers`. */
  tagsAbove?: ReactNode;
  /** Names to tint in brand blue when written as `@Name` in the text
   *  (orvain.dev "Tagging composer", design-approved). Drawn by a mirror
   *  layer behind the transparent-text textarea; unset = plain textarea. */
  mentions?: string[];
  /** Overrides forwarded to every `<Icon>` rendered by this component (5 instances).
   *  @example <MessageComposer iconProps={{ size: 32, strokeWidth: 2 }} /> */
  iconProps?: Partial<IconProps>;
  /** Overrides forwarded to the inner `<Avatar>`.
   *  @example <MessageComposer avatarProps={{ variant: 'image' }} /> */
  avatarProps?: Partial<AvatarProps>;
}

/** Per-type default icon for the leading action button. Every Figma type
 *  draws the same vertical paper clip ("Icons/attachment" → `paperclip`). */
const defaultActionIcon: Record<MessageComposerType, IconDefinition> = {
  actionFieldMain:     iconPaperclip,
  inFieldActionMain:   iconPaperclip,
  allInField:          iconPaperclip,
  actionFieldWithMain: iconPaperclip,
};

/** Figma icon box per leading-button placement (outer 48 → 20; type 2
 *  in-field 40 → 16 flat / 20 shadow; type 3 in-field 32 → 24). */
function leadingIconSize(type: MessageComposerType, shadow: boolean): number {
  if (type === 'allInField') return 24;
  if (type === 'inFieldActionMain') return shadow ? 20 : 16;
  return 20;
}

/** Whether the type renders an outer SEND button on the right. */
const hasOuterSend: Record<MessageComposerType, boolean> = {
  actionFieldMain:     true,
  inFieldActionMain:   true,
  allInField:          false,
  actionFieldWithMain: false,
};

/** Whether the leading action button lives INSIDE the field. */
const actionInField: Record<MessageComposerType, boolean> = {
  actionFieldMain:     false,
  inFieldActionMain:   true,
  allInField:          true,
  actionFieldWithMain: false,
};

/** Whether the type renders the in-field "right cluster" (attachment + secondary). */
const hasInFieldRightCluster: Record<MessageComposerType, boolean> = {
  actionFieldMain:     false,
  inFieldActionMain:   false,
  allInField:          true,
  actionFieldWithMain: true,
};

const typeClass: Record<MessageComposerType, string | undefined> = {
  actionFieldMain:     undefined,
  inFieldActionMain:   styles.typeInFieldActionMain,
  allInField:          styles.typeAllInField,
  actionFieldWithMain: styles.typeActionFieldWithMain,
};

/** Splits `text` into plain runs and `@Name` mention runs for the names given. */
function splitMentions(text: string, names: string[]): { text: string; mention: boolean }[] {
  const escaped = names
    .filter(Boolean)
    .sort((a, b) => b.length - a.length)
    .map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (escaped.length === 0) return [{ text, mention: false }];
  const re = new RegExp(`@(?:${escaped.join('|')})`, 'g');
  const out: { text: string; mention: boolean }[] = [];
  let last = 0;
  for (let m = re.exec(text); m; m = re.exec(text)) {
    if (m.index > last) out.push({ text: text.slice(last, m.index), mention: false });
    out.push({ text: m[0], mention: true });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ text: text.slice(last), mention: false });
  return out;
}

export const MessageComposer = forwardRef<HTMLTextAreaElement, MessageComposerProps>(
  (
    {
      type = 'actionFieldMain',
      shadow = false,
      disabled = false,
      value,
      defaultValue,
      placeholder = 'Type your message...',
      maxRows = 5,
      onValueChange,
      onRemoveTaggedUser,
      onSubmit,
      onActionClick,
      onSecondaryActionClick,
      onLinkClick,
      actionLabel = 'Add attachment',
      submitLabel = 'Send message',
      secondaryLabel = 'Add',
      linkLabel = 'Add link',
      actionIcon,
      secondaryIcon = iconPlus,
      taggedUsers,
      tagsAbove,
      mentions,
      id,
      className,
      onKeyDown,
      onFocus,
      onBlur,
      onPointerDown,
      iconProps,
      avatarProps,
      ...rest
    },
    ref,
  ) => {
    const generatedId = useId();
    const inputId = id ?? `${generatedId}-ta2`;

    const [currentValue, setCurrentValue, isControlled] = useControllableState({
      value,
      defaultValue: defaultValue ?? '',
      onChange: onValueChange,
      name: 'MessageComposer value',
    });
    const hasValue = currentValue.length > 0;

    /* Auto-grow — measure scrollHeight, clamp to (maxRows * lineHeight). */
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
      const lineHeight = parseFloat(cs.lineHeight) || 20;
      const maxH = lineHeight * maxRows;
      el.style.height = `${Math.min(el.scrollHeight, maxH)}px`;
    }, [currentValue, maxRows]);

    const handleChange = useCallback(
      (e: ChangeEvent<HTMLTextAreaElement>) => setCurrentValue(e.target.value),
      [setCurrentValue],
    );

    /**
     * Figma ships two distinct focus visuals — "Active"/"Typing" (white
     * surface, default border, no ring) and "Focused" (strong border +
     * ring) — that a plain `:focus-visible` can't distinguish, since
     * browsers treat text fields as focus-visible on click as well as
     * keyboard. Same model as TextArea V1: Active = focused via pointer
     * (empty or typing); Focused = focus arrived via keyboard (ring kept
     * while typing so keyboard users always see focus).
     */
    const pointerDownRef = useRef(false);
    const [isFocused, setIsFocused] = useState(false);
    const [focusedViaPointer, setFocusedViaPointer] = useState(false);

    const handlePointerDown = (e: PointerEvent<HTMLTextAreaElement>) => {
      pointerDownRef.current = true;
      onPointerDown?.(e);
    };
    /** The field box is taller than the 20px text line: a click on its padding
     *  should still focus the textarea (as a pointer focus), like Input. */
    const handleFieldPointerDown = (e: PointerEvent<HTMLDivElement>) => {
      const target = e.target as HTMLElement;
      if (disabled || target === innerRef.current || target.closest('button, a')) return;
      e.preventDefault();
      pointerDownRef.current = true;
      innerRef.current?.focus();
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

    const isActiveState = isFocused && focusedViaPointer;
    const isFocusedState = isFocused && !isActiveState;

    const handleKeyDown = useCallback(
      (e: KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey && hasValue && !disabled) {
          e.preventDefault();
          onSubmit?.(currentValue);
        }
        onKeyDown?.(e);
      },
      [currentValue, disabled, hasValue, onKeyDown, onSubmit],
    );

    const handleSubmitClick = useCallback(() => {
      if (!hasValue || disabled) return;
      onSubmit?.(currentValue);
    }, [currentValue, disabled, hasValue, onSubmit]);

    const resolvedActionIcon = actionIcon ?? defaultActionIcon[type];

    const hasTags = Boolean(tagsAbove) || (Array.isArray(taggedUsers) && taggedUsers.length > 0);

    const tagsContent: ReactNode =
      tagsAbove ??
      (taggedUsers?.map((user) => {
        const key = user.id ?? user.name;
        const matchIdx =
          user.match && user.name.toLowerCase().startsWith(user.match.toLowerCase())
            ? user.match.length
            : 0;
        const head = matchIdx > 0 ? user.name.slice(0, matchIdx) : user.name;
        const tail = matchIdx > 0 ? user.name.slice(matchIdx) : '';
        return (
          <span key={key} className={styles.tagChip}>
            <Avatar
              size={24}
              variant={user.avatarSrc ? 'image' : 'text'}
              {...(user.avatarSrc ? { src: user.avatarSrc } : {})}
              name={user.name}
              {...(user.initials ? { initials: user.initials } : {})}
              alt=""
              {...avatarProps}
              {...user.avatarProps}
            />
            <span className={styles.tagChipName}>
              {matchIdx > 0 ? (
                <>
                  <span className={styles.tagChipMatch}>{head}</span>
                  <span className={styles.tagChipRest}>{tail}</span>
                </>
              ) : (
                head
              )}
            </span>
            {(user.onRemove || onRemoveTaggedUser) && (
              <FlatButton
                className={styles.tagChipDismiss}
                variant="tertiary"
                intent="neutral"
                size="2xs"
                pill
                iconOnly
                aria-label={`Remove ${user.name}`}
                swapSoloIcon={<IconBase icon={iconClose} size={12} />}
                onClick={() => {
                  user.onRemove?.();
                  onRemoveTaggedUser?.(user);
                }}
              />
            )}
          </span>
        );
      }) ?? null);

    /* The leading action button (icon-only). Lives outside the field for
       types 1 & 4; inside the field for types 2 & 3. In type 3 it is a ghost
       icon button in the field's content. */
    const leadingIcon = (
      <IconBase icon={resolvedActionIcon} size={leadingIconSize(type, shadow)} aria-hidden="true" {...iconProps} />
    );
    const leadingButton =
      type === 'allInField' ? (
        <FieldEdgeButton
          variant="inline"
          className={styles.leadEdgeBtn}
          onClick={onActionClick}
          disabled={disabled}
          aria-label={actionLabel}
        >
          {leadingIcon}
        </FieldEdgeButton>
      ) : (
        <SkeuomorphicButton
          className={clsx(
            actionInField[type] && styles.innerBtn,
            actionInField[type] && shadow && type === 'inFieldActionMain' && styles.innerBtnSkeuo,
          )}
          variant="secondary"
          intent="neutral"
          size={actionInField[type] ? 'sm' : 'md'}
          pill
          onlyIcon
          aria-label={actionLabel}
          swapLeftIcon={leadingIcon}
          onClick={onActionClick}
          disabled={disabled}
        />
      );

    /* Send: the brand primary button, skeuomorphic with `shadow`. */
    const sendButton = (className: string | undefined, size: 'sm' | 'md', off: boolean, glyph: number) => {
      const icon = <IconBase icon={iconCursor} size={glyph} aria-hidden="true" {...iconProps} />;
      return shadow ? (
        <SkeuomorphicButton
          className={className ?? ''}
          variant="primary"
          intent="brand"
          size={size}
          pill
          onlyIcon
          aria-label={submitLabel}
          swapLeftIcon={icon}
          onClick={handleSubmitClick}
          disabled={off}
        />
      ) : (
        <FlatButton
          className={className}
          intent="brand"
          size={size}
          pill
          iconOnly
          aria-label={submitLabel}
          swapSoloIcon={icon}
          onClick={handleSubmitClick}
          disabled={off}
        />
      );
    };

    /* In-field right cluster — link (always) + secondary slot (Figma
       "Buttons": Icons/link + Icons/add, 28×28 flat buttons). The
       secondary slot is the user's "+" by default, but transforms into a
       blue SEND button when the field has content (matches Figma's
       "Type 3/4 Typing" variants where the plus collapses into send). */
    const inFieldRightCluster = (
      <span className={styles.innerBtnGroup}>
        <FieldEdgeButton
          variant="inline"
          className={styles.clusterBtn}
          onClick={onLinkClick}
          disabled={disabled}
          aria-label={linkLabel}
        >
          <IconBase icon={iconLink} size={20} aria-hidden="true" {...iconProps} />
        </FieldEdgeButton>
        {hasValue ? (
          sendButton(styles.innerSendBtn, 'sm', disabled, shadow ? 20 : 16)
        ) : (
          <FieldEdgeButton
            variant="inline"
            className={styles.clusterBtn}
            onClick={onSecondaryActionClick}
            disabled={disabled}
            aria-label={secondaryLabel}
          >
            <IconBase icon={secondaryIcon} size={20} aria-hidden="true" {...iconProps} />
          </FieldEdgeButton>
        )}
      </span>
    );

    const hasMentions = mentions != null && mentions.length > 0;
    const mirrorRef = useRef<HTMLSpanElement | null>(null);
    const textareaEl = (
      <textarea
        ref={setRefs}
        id={inputId}
        className={clsx(styles.textarea, hasMentions && styles.mentionInput)}
        placeholder={placeholder}
        disabled={disabled}
        value={isControlled ? value : undefined}
        defaultValue={isControlled ? undefined : defaultValue}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onPointerDown={handlePointerDown}
        onScroll={
          hasMentions
            ? (e) => {
                if (mirrorRef.current) mirrorRef.current.scrollTop = e.currentTarget.scrollTop;
              }
            : undefined
        }
        rows={1}
        {...rest}
      />
    );

    return (
      <div
        className={clsx(
          styles.root,
          typeClass[type],
          shadow && styles.shadow,
          disabled && styles.disabled,
          hasValue && styles.hasValue,
          className,
        )}
        data-type={type}
        data-shadow={shadow || undefined}
        data-disabled={disabled || undefined}
        data-state={
          disabled
            ? 'disabled'
            : hasValue
              ? 'typing'
              : hasTags
                ? 'tagging'
                : 'default'
        }
        data-interaction={isActiveState ? 'active' : isFocusedState ? 'focused' : undefined}
      >
        <div className={styles.row}>
          {!actionInField[type] && leadingButton}

          <div className={styles.fieldColumn}>
            {hasTags && <div className={styles.tagsStrip}>{tagsContent}</div>}

            <div
              className={clsx(
                styles.field,
                isActiveState && styles.active,
                isFocusedState && styles.focusedRing,
              )}
              onPointerDown={handleFieldPointerDown}
            >
              {actionInField[type] && leadingButton}

              {hasMentions ? (
                <span className={styles.mentionWrap}>
                  <span ref={mirrorRef} className={clsx(styles.textarea, styles.mentionMirror)} aria-hidden="true">
                    {splitMentions(currentValue, mentions!).map((part, i) =>
                      part.mention ? (
                        <span key={i} className={styles.mention}>
                          {part.text}
                        </span>
                      ) : (
                        part.text
                      ),
                    )}
                    {/* keeps a trailing newline's empty line measurable */}
                    {'\u200b'}
                  </span>
                  {textareaEl}
                </span>
              ) : (
                textareaEl
              )}

              {hasInFieldRightCluster[type] && inFieldRightCluster}
            </div>
          </div>

          {hasOuterSend[type] && sendButton(styles.sendBtn, 'md', disabled || !hasValue, 20)}
        </div>
      </div>
    );
  },
);

MessageComposer.displayName = 'MessageComposer';
