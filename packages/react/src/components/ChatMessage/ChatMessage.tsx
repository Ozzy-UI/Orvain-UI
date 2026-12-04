import { forwardRef, useCallback, useRef, useState, type CSSProperties, type FocusEvent, type HTMLAttributes, type PointerEvent, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { enGeneralChatMessage } from '@orvain/utils';
import { useMessages } from '../../internal/useMessages';
import { useControllableState } from '../../internal/useControllableState';
import { useIsomorphicLayoutEffect } from '../../internal/useIsomorphicLayoutEffect';
import { Avatar, type AvatarProps } from '../Avatar';
import { Link } from '../Link';
import { Text } from '../Text';
import { SpinnerInline } from '../Spinner/SpinnerInline';
import styles from '@orvain/styles/components/ChatMessage/ChatMessage.module.css';

/** Avatar height in px. */
export type ChatMessageAvatarSize = 20 | 24 | 28 | 32;
/** The bubble's text: `md` 16px, `sm` 14px for dense feeds and side panels. */
export type ChatMessageSize = 'md' | 'sm';

/** `message` (default): a chat bubble. `ask`: the question put to an assistant, used with `own`: a soft grey
 *  bubble with regular 14px text, the tight corner at the bottom end and the avatar level with the bubble's foot. */
export type ChatMessageAppearance = 'message' | 'ask';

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
  /** Tools shown beside the bubble on hover or focus (a ButtonGroup of react · reply · more). */
  actions?: ReactNode;
  /**
   * The tools sit above the bubble instead of beside it (no room beside it). `auto` measures the
   * room on hover and focus and moves them above when they would not fit; while hidden they wait
   * inside the bubble, so they never widen the page.
   */
  actionsAbove?: boolean | 'auto';
  /** The bubble's text size. Default `md` (16px). */
  size?: ChatMessageSize | undefined;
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
      size = 'md',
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
      onFocus,
      ...rest
    },
    ref,
  ) => {
    const t = useMessages(enGeneralChatMessage);
    const header = showAuthor && (author != null || time != null || headerEnd != null);
    const wrap = useRef<HTMLDivElement>(null);
    const text = useRef<HTMLDivElement>(null);
    const [open, setOpen] = useControllableState<boolean>({ value: expanded, defaultValue: defaultExpanded, onChange: onExpandedChange });
    const [long, setLong] = useState(false);
    const [noRoom, setNoRoom] = useState(false);
    const auto = actionsAbove === 'auto';
    const above = auto ? noRoom : actionsAbove;
    const clamped = clampLines != null && !open;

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

    // `actionsAbove="auto"`: is there room for the tools beside the bubble, inside the message's column?
    const place = useCallback(
      (root: HTMLElement) => {
        if (!auto) return;
        const w = wrap.current;
        const tools = w?.querySelector<HTMLElement>(`:scope > .${styles.actions}`);
        if (!w || !tools) return;
        const outer = root.getBoundingClientRect();
        const inner = w.getBoundingClientRect();
        const room = own ? inner.left - outer.left : outer.right - inner.right;
        setNoRoom(room < tools.offsetWidth + 6);
      },
      [auto, own],
    );

    return (
      <div
        ref={ref}
        onPointerEnter={(e: PointerEvent<HTMLDivElement>) => {
          place(e.currentTarget);
          onPointerEnter?.(e);
        }}
        onFocus={(e: FocusEvent<HTMLDivElement>) => {
          place(e.currentTarget);
          onFocus?.(e);
        }}
        className={clsx(
          styles.root,
          own && styles.own,
          appearance === 'ask' && styles.ask,
          avatar && styles.hasAvatar,
          avatar && styles[`av${avatarSize}`],
          header && styles.withHeader,
          continued && styles.continued,
          above && styles.actionsAbove,
          auto && styles.actionsAuto,
          size === 'sm' && styles.sizeSm,
          className,
        )}
        {...rest}
      >
        {avatar ? <div className={styles.avatar}>{showAvatar ? <Avatar variant="soft" alt="" {...avatar} size={avatarSize} aria-hidden="true" /> : null}</div> : null}
        <div className={styles.body}>
          {header ? (
            <div className={styles.header}>
              {author != null ? (
                <Text as="b" size={14} weight="semiBold" leading="snug" tone="primary" truncate className={styles.author}>
                  {author}
                </Text>
              ) : null}
              {time != null ? (
                <Text as="span" size={14} weight="medium" leading="snug" tone="mutedOnFill" numeric>
                  · {time}
                </Text>
              ) : null}
              {headerEnd != null ? <span className={styles.headerEnd}>{headerEnd}</span> : null}
            </div>
          ) : null}
          <div ref={wrap} className={styles.bubbleWrap}>
            <div className={clsx(styles.bubble, typing && styles.typing, bare && !typing && styles.bare)}>
              {typing ? (
                <SpinnerInline type="dots" size={24} aria-hidden="true" />
              ) : clampLines != null ? (
                <div ref={text} className={clsx(styles.text, clamped && styles.clamp)} style={{ '--cm-lines': clampLines } as CSSProperties}>
                  {children}
                </div>
              ) : (
                children
              )}
            </div>
            {actions ? <div className={styles.actions}>{actions}</div> : null}
          </div>
          {clampLines != null && !typing && (long || open) ? (
            <Link className={styles.more} aria-expanded={open} onClick={() => setOpen(!open)}>
              {open ? (lessLabel ?? t('general.chatMessage.showLess')) : (moreLabel ?? t('general.chatMessage.showMore'))}
            </Link>
          ) : null}
          {reactions ? <div className={styles.reactions}>{reactions}</div> : null}
          {meta ? <div className={styles.meta}>{meta}</div> : null}
        </div>
      </div>
    );
  },
);
ChatMessage.displayName = 'ChatMessage';
