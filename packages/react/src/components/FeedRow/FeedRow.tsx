import { forwardRef, type HTMLAttributes, type MouseEvent, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { FileTile } from '../FileTile';
import { Text } from '../Text';
import { FeedFace } from '../blocks/activityFeed/FeedParts/FeedFace';
import { FeedTime } from '../blocks/activityFeed/FeedParts/FeedTime';
import { RowActions } from '../blocks/activityFeed/FeedParts/RowActions';
import { UnreadDot } from '../blocks/activityFeed/FeedParts/UnreadDot';
import styles from '@orvain/styles/components/FeedRow/FeedRow.module.css';

/** `plain`: clear until hover. `nested`: clear, inside a grey card (hover goes one step darker). */
export type FeedRowLook = 'plain' | 'nested';
/** `inline`: the time and the dot float at the end of the first line. `corner`: they sit in the row's top right corner. */
export type FeedRowMeta = 'inline' | 'corner';
/** `corner`: over the bottom right corner. `gutter`: under a corner time. `middle`: centred on the row, in the time's place. `side`: in a column of its own at the row's end (level with the first line; on a narrow card on a line of its own under the text): the block keeps that room, so the tray never covers the time or the text. */
export type FeedRowActionsAt = 'corner' | 'gutter' | 'middle' | 'side';
/** The attachment under the text: the base File Tile. */
export interface FeedRowFile {
  name: string;
  /** A format, an extension or a file name for the icon. Defaults to `name`. */
  type?: string | undefined;
  /** The second line ("Figma · 4.2 MB"). */
  meta?: string | undefined;
}

export interface FeedRowProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** The first line: who did what. `<b>` marks the names. */
  sentence: ReactNode;
  /** The `id` of the first line, for `aria-labelledby`. */
  sentenceId?: string | undefined;
  /** A second, quieter line under it. */
  line?: ReactNode;
  /** Keeps the second line on one line, cut with an ellipsis. */
  lineClamp?: boolean | undefined;
  /** A face: a memoji image, cropped to a circle. */
  face?: string | undefined;
  /** Two faces folded into one library Avatar Group. Wins over `face`. */
  faces?: readonly string[] | undefined;
  /** Anything else in front of the text (an Icon Tile). Wins over `face` and `faces`. */
  lead?: ReactNode;
  /** A quoted message in a soft card under the text. */
  quote?: ReactNode;
  /** An attachment under the text: the base File Tile. Pressable with `onFileClick`. */
  file?: FeedRowFile | undefined;
  /** Pressing the file tile. */
  onFileClick?: ((event: MouseEvent<HTMLElement>) => void) | undefined;
  /** A small picture at the end of the text (a post's photo). */
  media?: ReactNode;
  /** The time: a `<time>`, or one in a tooltip with the full date. */
  time?: ReactNode;
  /** The `datetime` of the time: wraps it in a `<time>`. */
  timeDateTime?: string | undefined;
  /** The full date in the time's tooltip ("Monday, 2 November, 14:05"). */
  timeFull?: string | undefined;
  /** Draws the unread dot and sets the first line in ink with bolder names. */
  unread?: boolean | undefined;
  /** Makes the dot a button ("Mark as read"): its name and its tooltip. */
  dotLabel?: string | undefined;
  /** A keycap in the dot's tooltip ("U"). */
  dotShortcut?: string | undefined;
  /** Pressing the dot. */
  onDotClick?: ((event: MouseEvent<HTMLElement>) => void) | undefined;
  /** Where the time and the dot sit. Default `inline`. */
  meta?: FeedRowMeta | undefined;
  /** Quiet actions (Icon Buttons, a FeedMenu) in a RowActions pill, shown on hover and focus. */
  actions?: ReactNode;
  /** What the tray of actions is called. */
  actionsLabel?: string | undefined;
  /** Where the tray sits. Default `corner`. */
  actionsAt?: FeedRowActionsAt | undefined;
  /** Keeps the tray shown (a menu of one of its buttons is open). */
  actionsPinned?: boolean | undefined;
  /** Default `plain`. */
  look?: FeedRowLook | undefined;
  /** The row is the current one: surface-softer (hover goes to surface-muted). */
  selected?: boolean | undefined;
  /** Less padding: a row inside a stack. */
  compact?: boolean | undefined;
  /** More under the text: reactions, buttons, a panel that opens in place. */
  children?: ReactNode;
}

/**
 * FeedRow: one row of an activity feed or an inbox. Something in front (a face, two faces,
 * an Icon Tile), a sentence with an optional second line, what the row carries (a quote, a
 * file, your own content), the time with an unread dot, and a tray of quiet actions on hover
 * and focus. The row is a plain `div`: give it the `role`, `tabIndex` and keys its feed
 * needs. Its own controls (the dot, the file) are not tab stops: the feed moves into the row
 * with the arrow keys.
 */
export const FeedRow = forwardRef<HTMLDivElement, FeedRowProps>(function FeedRow(
  {
    sentence,
    sentenceId,
    line,
    lineClamp = false,
    face,
    faces,
    lead,
    quote,
    file,
    onFileClick,
    media,
    time,
    timeDateTime,
    timeFull,
    unread = false,
    dotLabel,
    dotShortcut,
    onDotClick,
    meta = 'inline',
    actions,
    actionsLabel,
    actionsAt = 'corner',
    actionsPinned = false,
    look = 'plain',
    selected = false,
    compact = false,
    className,
    children,
    ...rest
  },
  ref,
) {
  const s = styles as Record<string, string | undefined>;
  const corner = meta === 'corner';
  const leadNode = lead ?? (faces?.length ? <FeedFace faces={faces} size={28} /> : face ? <FeedFace src={face} size={36} /> : null);
  const metaNode =
    time != null || unread || dotLabel != null ? (
      <span className={corner ? styles.metaCorner : styles.metaInline}>
        {time != null ? (
          <FeedTime tone={corner ? 'mutedOnFill' : 'muted'} weight={corner ? 'medium' : 'regular'} dateTime={timeDateTime} full={timeFull}>
            {time}
          </FeedTime>
        ) : null}
        <UnreadDot unread={unread} as={dotLabel != null ? 'button' : 'dot'} label={dotLabel} shortcut={dotShortcut} onToggle={onDotClick} />
      </span>
    ) : null;
  const text = (
    <>
      <Text as="p" size={14} leading={1.4} tone={unread ? 'primary' : 'secondary'} id={sentenceId} className={styles.sentence}>
        {corner ? null : metaNode}
        {sentence}
      </Text>
      {line != null ? (
        <Text as="p" size={14} leading={1.4} tone="mutedOnFill" className={clsx(styles.line, lineClamp && styles.lineClamp)}>
          {line}
        </Text>
      ) : null}
    </>
  );
  return (
    <div
      {...rest}
      ref={ref}
      className={clsx(
        styles.root,
        s[`look-${look}`],
        unread && styles.unread,
        selected && styles.selected,
        compact && styles.compact,
        actions != null && actionsAt === 'middle' && styles.swapMeta,
        className,
      )}
      data-selected={selected ? '' : undefined}
      data-unread={unread ? '' : undefined}
    >
      {leadNode != null ? <span className={styles.lead} data-feed-lead="">{leadNode}</span> : null}
      <div className={clsx(styles.body, corner && styles.bodyGutter)}>
        <div className={styles.withMedia}>
          <div className={styles.textCol}>{text}</div>
          {media != null ? <span className={styles.media}>{media}</span> : null}
        </div>
        {quote != null ? (
          <Text as="div" size={14} leading={1.4} tone="secondary" className={styles.quote}>
            {quote}
          </Text>
        ) : null}
        {file ? (
          <div className={styles.files}>
            <FileTile className={styles.fileTile} name={file.name} type={file.type} meta={file.meta} {...(onFileClick ? { 'data-act': 'file', tabIndex: -1, onClick: onFileClick } : {})} />
          </div>
        ) : null}
        {children}
      </div>
      {corner ? metaNode : null}
      {actions != null ? (
        <RowActions label={actionsLabel} at={actionsAt} pinned={actionsPinned}>
          {actions}
        </RowActions>
      ) : null}
    </div>
  );
});
