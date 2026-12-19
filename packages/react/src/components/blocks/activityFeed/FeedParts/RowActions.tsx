import { type ReactNode } from 'react';
import { clsx } from 'clsx';
import type { IconSource } from '@orvain/icons';
import { ButtonGroup } from '../../../ButtonGroup';
import { IconButton } from '../../../IconButton';
import { FeedTip } from './FeedTip';
import styles from '@orvain/styles/components/blocks/activityFeed/FeedParts/FeedPieces.module.css';

/** One quiet action: an Icon Button with a tooltip (`label` and `shortcut`). */
export interface RowAction {
  key: string;
  icon: IconSource;
  label: string;
  /** A keycap in the tooltip ("R"). */
  shortcut?: string | undefined;
  onClick?: (() => void) | undefined;
  disabled?: boolean | undefined;
  /** Names the action for the feed's key handling (`data-act`). */
  act?: string | undefined;
}

export interface RowActionsProps {
  /** What the pill is called. */
  label?: string | undefined;
  /** `corner`: over the bottom right corner. `gutter`: under a corner time. `middle`: centred on the row, in the time's place. `side`: a column of its own at the row's end (a narrow card: a line of its own); the row keeps the room. Default `corner`. */
  at?: 'corner' | 'gutter' | 'middle' | 'side' | undefined;
  /** Keeps the pill shown (a menu of one of its buttons is open). */
  pinned?: boolean | undefined;
  /** Data-driven actions: each is an Icon Button 28 round with a tooltip. */
  actions?: readonly RowAction[] | undefined;
  /** An action was pressed, with its key (after the action's own `onClick`); the Vue `action` event. */
  onAction?: ((key: string) => void) | undefined;
  /** Your own cells (a FeedMenu, Icon Buttons), after `actions`. */
  children?: ReactNode;
  className?: string | undefined;
}

/**
 * RowActions: the pill of quiet actions over a row. A library Button Group (pill, white tray) of 28 round Icon Buttons,
 * shown on hover and focus, always shown where there is no hover. Put it as a direct child of the row (a `position: relative` box)
 * and it sits inside the row's own box, so no `overflow` on the row's parents is needed to show it.
 * The buttons are reached with the arrow keys, not Tab. Internal to the activity feed and notification blocks.
 */
export function RowActions({ label, at = 'corner', pinned = false, actions, onAction, children, className }: RowActionsProps) {
  return (
    <ButtonGroup
      className={clsx(styles.actions, styles[`at-${at}`], className)}
      look="tray"
      tone="white"
      corners="round"
      size={28}
      ownButtons
      label={label}
      data-pinned={pinned ? '' : undefined}
    >
      {actions?.map((a) => (
        <FeedTip key={a.key} label={a.label} {...(a.shortcut ? { shortcut: a.shortcut } : {})}>
          <IconButton size={28} shape="round" icon={a.icon} aria-label={a.label} tabIndex={-1} data-act={a.act ?? a.key} disabled={a.disabled} onClick={() => { a.onClick?.(); onAction?.(a.key); }} />
        </FeedTip>
      ))}
      {children}
    </ButtonGroup>
  );
}
