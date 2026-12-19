import { forwardRef, useCallback, useEffect, useRef, useState, type ButtonHTMLAttributes, type FocusEvent, type HTMLAttributes, type PointerEvent, type ReactNode, type Ref } from 'react';
import { clsx } from 'clsx';
import { enGeneralChatMessage } from '@orvain/utils';
import { useMessages } from '../../internal/useMessages';
import { useControllableState } from '../../internal/useControllableState';
import { useIsomorphicLayoutEffect } from '../../internal/useIsomorphicLayoutEffect';
import { Avatar, type AvatarProps } from '../Avatar';
import { Link } from '../Link';
import { Text } from '../Text';
import { SpinnerInline } from '../Spinner/SpinnerInline';
import { floatingClass, useFloating } from '../../internal/useFloating';
import { usePresence } from '../../internal/usePresence';
import styles from '@orvain/styles/components/ChatMessage/ChatMessage.module.css';

/** Avatar height in px. */
export type ChatMessageAvatarSize = 20 | 24 | 28 | 32;
/** The bubble's text: `md` 16px, `sm` 14px for dense feeds and side panels. */
export type ChatMessageSize = 'md' | 'sm';

/** `message` (default): a chat bubble. `ask`: the question put to an assistant, used with `own`: a soft grey
 *  bubble with regular 14px text, the tight corner at the bottom end and the avatar level with the bubble's foot. */
export type ChatMessageAppearance = 'message' | 'ask';

/** The incoming bubble's fill: `soft` (default) on a plain page, `light` on a grey panel or card. */
export type ChatMessageSurface = 'soft' | 'light';

/** `sent` (default), or `sending`: the message is on its way, the bubble is quieter and the row is `aria-busy`. */
export type ChatMessageStatus = 'sent' | 'sending';

/** Attributes and handlers for the pressable bubble button: native button attributes plus `data-*`. */
export type ChatMessageBubbleProps = ButtonHTMLAttributes<HTMLButtonElement> & { 'aria-description'?: string | undefined; [key: `data-${string}`]: string | undefined };

export interface ChatMessageProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** The message: plain text, or text with highlighted parts (mentions, links). */
  children?: ReactNode;
  /** Who wrote it, on the author line. */
  author?: ReactNode;
  /** When, after the author ("10:42"). */
  time?: ReactNode;
  /**
   * The author's Avatar (`src`, `initials`, `presence`…). Gives the message its avatar column; without it the
   * bubble starts at the edge (your own messages usually have none). It is decoration: the author line names them.
   */
  avatar?: Partial<AvatarProps> | undefined;
  /** Avatar height. Default 28. */
  avatarSize?: ChatMessageAvatarSize;
  /** Your message: ink bubble, mirrored to the end. */
  own?: boolean;
  /** Default `message`. `ask` is the question bubble of the assistant blocks (use with `own`). */
  appearance?: ChatMessageAppearance;
  /** Show the author and time line. Turn it off for the next messages of the same author. Default true. */
  showAuthor?: boolean;
  /** Show the avatar (its column stays when hidden, so grouped bubbles line up). Default true. */
  showAvatar?: boolean;
  /** Another message of the same author follows: the bottom corner on the avatar side stays tight. */
  continued?: boolean;
  /** The bubble shows the typing dots instead of `children`. */
  typing?: boolean;
  /** Reactions under the bubble (ReactionPill, size 24). */
  reactions?: ReactNode;
  /** A line under the message, such as "Seen" and an AvatarGroup. */
  meta?: ReactNode;
  /** Tools that float beside the bubble on hover or focus (a ButtonGroup of react · reply · more). A message with tools takes keyboard focus; Tab goes on into them. */
  actions?: ReactNode;
  /**
   * The tools sit above the bubble instead of beside it. By default (and with `auto`) they sit beside it and
   * the shared floating engine flips them above when there is no room.
   */
  actionsAbove?: boolean | 'auto';
  /** The incoming bubble's fill. `light` is for a message on a grey panel (an assistant block). Default `soft`. */
  surface?: ChatMessageSurface | undefined;
  /** A hairline round the bubble (a bubble that sits on a panel of its own colour). */
  bordered?: boolean | undefined;
  /** Indents an `ask` row from the start, so a short question sits towards the end of a wide column. */
  indent?: boolean | undefined;
  /** `sending` quiets the bubble while the message goes out. Default `sent`. */
  status?: ChatMessageStatus | undefined;
  /** Names the typing dots for a screen reader ("Pam is typing"). */
  typingLabel?: string | undefined;
  /** The bubble's text size. Default `md` (16px). */
  size?: ChatMessageSize | undefined;
  /** The bubble is a button (it opens a menu or takes a tap): a soft wash on hover and while its menu is open, its own focus ring. Give it `aria-*`, `data-*` and handlers in `bubbleProps`. */
  pressable?: boolean | undefined;
  /** Attributes and handlers for the pressable bubble button (`aria-haspopup`, `aria-expanded`, `onClick`, `data-*`). Only used with `pressable`. */
  bubbleProps?: ChatMessageBubbleProps | undefined;
  /** Receives the bubble element: the button when `pressable`, else the bubble box. */
  bubbleRef?: ((el: HTMLElement | null) => void) | undefined;
  /** Pinned on the bubble's bottom end corner (a stacked ReactionPill). */
  badge?: ReactNode;
  /** The bubble spans the whole row instead of fitting its content (a voice note, a wide card). */
  fill?: boolean | undefined;
  /** After the time on the author line: an "Edited" note, an unread dot. */
  headerEnd?: ReactNode;
  /** The content is its own surface (a File Tile, a picture): no bubble fill or padding around it. */
  bare?: boolean | undefined;
  /** Folds a long message after this many lines, with a "Show more" link under the bubble. */
  clampLines?: 2 | 3 | 4 | undefined;
  /** The folded message is open (controlled). */
  expanded?: boolean | undefined;
  /** Open at first (uncontrolled). */
  defaultExpanded?: boolean | undefined;
  /** The link under a folded message was pressed. */
  onExpandedChange?: ((expanded: boolean) => void) | undefined;
  /** The link's words while folded. Default "Show more". */
  moreLabel?: string | undefined;
  /** The link's words while open. Default "Show less". */
  lessLabel?: string | undefined;
}

/**
 * ChatMessage — one message of a chat thread: avatar with presence, the author and time line, the bubble (soft for
 * incoming, ink for yours), reactions and a meta line. Consecutive messages of one author hide the author line and the
 * avatar (`showAuthor`, `showAvatar`) and keep the tail corner tight while another one follows (`continued`).
 */
export const ChatMessage = forwardRef<HTMLDivElement, ChatMessageProps>(
  (
    {
      children,
      author,
      time,
      avatar,
      avatarSize = 28,
      own = false,
      appearance = 'message',
      showAuthor = true,
      showAvatar = true,
      continued = false,
      typing = false,
      reactions,
      meta,
      actions,
      actionsAbove = false,
      surface = 'soft',
      bordered = false,
      indent = false,
      status = 'sent',
      typingLabel,
      size = 'md',
      pressable = false,
      bubbleProps,
      bubbleRef,
      badge,
      fill = false,
      headerEnd,
      bare = false,
      clampLines,
      expanded,
      defaultExpanded = false,
      onExpandedChange,
      moreLabel,
      lessLabel,
      className,
      onPointerEnter,
      onPointerLeave,
      onFocus,
      onBlur,
      tabIndex,
      ...rest
    },
    ref,
  ) => {
    const t = useMessages(enGeneralChatMessage);
    const header = showAuthor && (author != null || time != null || headerEnd != null);
    const wrap = useRef<HTMLDivElement>(null);
    const tools = useRef<HTMLDivElement>(null);
    const text = useRef<HTMLElement>(null);
    const [open, setOpen] = useControllableState<boolean>({ value: expanded, defaultValue: defaultExpanded, onChange: onExpandedChange });
    const [long, setLong] = useState(false);
    const clamped = clampLines != null && !open;
    const hasActions = actions != null && actions !== false;

    // A folded message that does not fit its lines gets the link; once shown it stays (it also folds the message back).
    useIsomorphicLayoutEffect(() => {
      const el = text.current;
      if (!el || !clamped) return undefined;
      const measure = () => {
        if (el.scrollHeight > el.clientHeight + 1) setLong(true);
      };
      measure();
      if (typeof ResizeObserver === 'undefined') return undefined;
      const ro = new ResizeObserver(measure);
      ro.observe(el);
      return () => ro.disconnect();
    }, [clamped, children]);

    // The tools float beside the bubble while the message is hovered or holds focus; the floating engine flips them above when there is no room.
    const [hot, setHot] = useState(false);
    const timer = useRef<ReturnType<typeof setTimeout>>();
    useEffect(() => () => clearTimeout(timer.current), []);
    const show = useCallback(() => {
      clearTimeout(timer.current);
      setHot(true);
    }, []);
    const hide = useCallback((root: HTMLElement) => {
      clearTimeout(timer.current);
      const check = () => {
        // A menu opened from the tools keeps them; so does focus inside the message.
        if (tools.current?.querySelector('[aria-expanded="true"]') || root.matches(':focus-within')) {
          timer.current = setTimeout(check, 100);
          return;
        }
        setHot(false);
      };
      timer.current = setTimeout(check, 100);
    }, []);
    const { present } = usePresence(hot && hasActions, tools);
    const beside = actionsAbove !== true;
    useFloating({
      open: present,
      anchor: wrap,
      floating: tools,
      side: beside ? (own ? 'inline-start' : 'inline-end') : 'top',
      align: beside ? 'start' : own ? 'start' : 'end',
      flip: beside ? ['top'] : true,
      shift: 'both',
    });

    return (
      <div
        ref={ref}
        tabIndex={tabIndex ?? (hasActions ? 0 : undefined)}
        aria-busy={status === 'sending' ? true : undefined}
        onPointerEnter={(e: PointerEvent<HTMLDivElement>) => {
          show();
          onPointerEnter?.(e);
        }}
        onPointerLeave={(e: PointerEvent<HTMLDivElement>) => {
          hide(e.currentTarget);
          onPointerLeave?.(e);
        }}
        onFocus={(e: FocusEvent<HTMLDivElement>) => {
          show();
          onFocus?.(e);
        }}
        onBlur={(e: FocusEvent<HTMLDivElement>) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) hide(e.currentTarget);
          onBlur?.(e);
        }}
        className={clsx(
          styles.root,
          own && styles.own,
          appearance === 'ask' && styles.ask,
          avatar && styles.hasAvatar,
          continued && styles.continued,
          surface === 'light' && styles.surfaceLight,
          bordered && styles.bordered,
          indent && styles.indent,
          fill && styles.fill,
          status === 'sending' && styles.sending,
          className,
        )}
        {...rest}
      >
        {avatar ? (
          <div className={styles.avatar}>
            <Avatar variant="soft" alt="" {...avatar} size={avatarSize} aria-hidden="true" className={clsx(avatar.className, !showAvatar && styles.ghost)} />
          </div>
        ) : null}
        <div className={styles.body}>
          {header ? (
            <div className={styles.header}>
              {author != null ? (
                <Text as="b" size={14} weight="semiBold" leading="snug" tone="primary" truncate fullTextOnHover className={styles.author}>
                  {author}
                </Text>
              ) : null}
              {time != null ? (
                <Text as="span" size={14} weight="medium" leading="snug" tone="mutedOnFill" numeric>
                  · {time}
                </Text>
              ) : null}
              {headerEnd != null ? (
                <Text as="span" size={14} weight="medium" leading="snug" tone="mutedOnFill" className={styles.headerEnd}>
                  {headerEnd}
                </Text>
              ) : null}
            </div>
          ) : null}
          <div ref={wrap} className={styles.bubbleWrap}>
            {(() => {
              const content = typing ? (
                <SpinnerInline type="dots" size={24} label={typingLabel} />
              ) : bare ? (
                children
              ) : (
                <Text
                  ref={text}
                  as={pressable ? 'span' : 'div'}
                  size={size === 'sm' || appearance === 'ask' ? 14 : 16}
                  weight={appearance === 'ask' ? 'regular' : 'medium'}
                  leading="normal"
                  tone="inherit"
                  {...(clamped && clampLines ? { lines: clampLines } : {})}
                  className={styles.text}
                >
                  {children}
                </Text>
              );
              const bubbleClass = clsx(styles.bubble, typing && styles.typing, bare && !typing && styles.bare);
              return pressable ? (
                <button type="button" data-chat-bubble="" {...bubbleProps} ref={bubbleRef as Ref<HTMLButtonElement>} className={clsx(bubbleClass, styles.pressable, bubbleProps?.className)}>
                  {content}
                </button>
              ) : (
                <div ref={bubbleRef as Ref<HTMLDivElement>} data-chat-bubble="" className={bubbleClass}>
                  {content}
                </div>
              );
            })()}
            {badge != null && badge !== false ? <span className={styles.badge}>{badge}</span> : null}
            {hasActions ? (
              <div ref={tools} className={clsx(floatingClass, styles.actions, present ? styles.live : styles.idle)}>
                {actions}
              </div>
            ) : null}
          </div>
          {clampLines != null && !typing && (long || open) ? (
            <Link className={styles.more} aria-expanded={open} onClick={() => setOpen(!open)}>
              {open ? (lessLabel ?? t('general.chatMessage.showLess')) : (moreLabel ?? t('general.chatMessage.showMore'))}
            </Link>
          ) : null}
          {reactions ? <div className={styles.reactions}>{reactions}</div> : null}
          {meta ? (
            <Text as="div" size={12} weight="medium" leading="snug" tone="mutedOnFill" className={styles.meta}>
              {meta}
            </Text>
          ) : null}
        </div>
      </div>
    );
  },
);
ChatMessage.displayName = 'ChatMessage';
