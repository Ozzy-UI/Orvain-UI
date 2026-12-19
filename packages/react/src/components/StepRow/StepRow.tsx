import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { ChatMessage } from '../ChatMessage';
import { StatusIcon } from '../StatusIcon';
import styles from '@orvain/styles/components/StepRow/StepRow.module.css';

/** Where the step is (`waiting` means it needs you), or a finding's severity. */
export type StepRowStatus = 'pending' | 'running' | 'waiting' | 'done' | 'failed' | 'paused' | 'skipped' | 'critical' | 'warning' | 'note';

export interface StepRowProps extends Omit<HTMLAttributes<HTMLElement>, 'title' | 'children' | 'onToggle'> {
  /** The app at work: a `Logo appearance="tile"` (or an AiMark star). A
   *  `size="sm"` sub-step has none: its StatusIcon is the node. */
  tile?: ReactNode;
  /** Present tense while it works ("Drafting the release notes"), past once done. */
  title: ReactNode;
  /** What it touched ("Releases / v3.2.0 · 4 sections, 412 words"). */
  meta?: ReactNode;
  /** Its time on the right ("11.4s", or the live clock). */
  time?: string;
  /** Default `done`. */
  status?: StepRowStatus;
  /** While running: how far along, 0 to 1. The tile's outline traces it. */
  progress?: number;
  /** A caret after the title, while it is being written. */
  typing?: boolean;
  /** Opens the slot below (children) in place. */
  open?: boolean;
  /** Draws the row as pointed at (from a linked strip segment). */
  lit?: boolean;
  /** Makes the label a button that toggles the row. */
  onToggle?: () => void;
  /** Between the label and the time: a file chip, a figure. */
  aside?: ReactNode;
  /** Shown in place of the time on hover and focus (Rewind). */
  action?: ReactNode;
  /** `note`: a person's note on the agent's rail (Agent steering). The tile
   *  is their Avatar, without a StatusIcon; the title sits in the soft chat
   *  bubble, dashed while `pending` (it waits for the step at work); `meta`
   *  is its status line. What it dropped or stopped opens below. Default `step`. */
  kind?: 'step' | 'note';
  /** `compact`: one line, centred, as a checkpoint. Default `default`. */
  density?: 'default' | 'compact';
  /** `sm`: a sub-step under a step at work, a 16px StatusIcon for a node and
   *  one 13px line, its receipt in `aside`. Default `md`. */
  size?: 'md' | 'sm';
  /** The tile's size: `md` 30px (default) or `sm` 24px (a compact trail). */
  tileSize?: 'md' | 'sm';
  /** Draws the tile's ring dashed and shows it before the step starts: a step that is ahead and asks first. */
  dashed?: boolean;
  /** Rings the tile: the checkpoint you are on. */
  current?: boolean;
  /** Fades the row: a step a rewind would fold away. */
  dimmed?: boolean;
  /** No check badge once done (a checkpoint list, where every row is done). */
  quiet?: boolean;
  /** BranchRail: the tile's `data-rail-node` id. `null` keeps the row off the rail. */
  railNode?: string | null;
  /** BranchRail: hangs this node off that node (a sub-step off its step). */
  railParent?: string;
  /** `li` (default, inside a list) or `div`. */
  as?: 'li' | 'div';
  /** What opens below: an ApprovalPanel, a failure, the step's details. */
  children?: ReactNode;
}

/**
 * StepRow — one step an agent took, on a rail: its app tile with a StatusIcon
 * outline that traces the step while it runs and a badge once it is done,
 * failed or waiting; the label and what it touched; its time on the right.
 * A slot below opens in place. `size="sm"` is a sub-step on the branch of
 * the step at work. Used by Agent monitor, Agent checkpoints and Agent trail.
 */
export const StepRow = forwardRef<HTMLElement, StepRowProps>(
  (
    { tile, title, meta, time, aside, action, kind = 'step', density = 'default', size = 'md', tileSize = 'md', current, dashed, dimmed, quiet, status = 'done', progress, typing, open, lit, onToggle, railNode, railParent, as = 'li', children, className, ...rest },
    ref,
  ) => {
    const Tag = as;
    const text = (
      <>
        {kind === 'note' ? (
          <ChatMessage size="sm" status={status === 'pending' ? 'sending' : 'sent'} className={styles.noteBubble}>
            {title}
          </ChatMessage>
        ) : (
          <span className={clsx(styles.title, typing && styles.typing)}>{title}</span>
        )}
        {meta != null && <span className={styles.meta}>{meta}</span>}
      </>
    );
    return (
      <Tag
        ref={ref as never}
        className={clsx(styles.root, className)}
        data-status={status}
        data-open={open ? '' : undefined}
        data-lit={lit ? '' : undefined}
        data-clickable={onToggle ? '' : undefined}
        data-density={density}
        data-kind={kind === 'note' ? 'note' : undefined}
        data-size={size === 'sm' ? 'sm' : undefined}
        data-tile={size !== 'sm' && tileSize === 'sm' ? 'sm' : undefined}
        data-current={current ? '' : undefined}
        data-dimmed={dimmed ? '' : undefined}
        {...rest}
      >
        <span
          className={styles.node}
          {...(railNode !== null ? { 'data-rail-node': railNode ?? '' } : {})}
          {...(railParent ? { 'data-rail-parent': railParent } : {})}
        >
          {size === 'sm' ? (
            <StatusIcon status={status} aria-hidden="true" />
          ) : kind === 'note' || (quiet && status === 'done') ? (
            tile
          ) : (
            <StatusIcon
              appearance="outline"
              status={status}
              {...(progress != null ? { progress } : {})}
              {...(dashed ? { dashed: true } : {})}
              {...(tileSize === 'sm' ? { tileSize: 24, tileRadius: 7.5 } : {})}
            >
              {tile}
            </StatusIcon>
          )}
        </span>
        {onToggle ? (
          <button type="button" className={styles.main} aria-expanded={!!open} onClick={onToggle}>
            {text}
          </button>
        ) : (
          <div className={styles.main}>{text}</div>
        )}
        <span className={styles.end}>
          {aside}
          {(time != null || action != null) && (
            <span className={styles.endSlot}>
              {time != null && <span className={styles.time}>{time}</span>}
              {action != null && <span className={styles.action}>{action}</span>}
            </span>
          )}
        </span>
        {children != null && (
          <div className={styles.extra}>
            <div className={styles.extraInner}>
              <div className={styles.panel}>{children}</div>
            </div>
          </div>
        )}
      </Tag>
    );
  },
);
StepRow.displayName = 'StepRow';
