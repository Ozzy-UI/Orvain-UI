import type { ReactNode } from 'react';
import { TooltipTrigger } from '../../../Tooltip';
import { KbdKey } from '../../../KbdKey';
import styles from '@orvain/styles/components/blocks/activityFeed/FeedParts/FeedPieces.module.css';

export interface FeedTipProps {
  /** The tooltip text (the full date, "Mark as read"). */
  label: string;
  /** A keycap after the text ("U"). */
  shortcut?: string;
  /** The control or text it hangs from. */
  children: ReactNode;
}

/**
 * The dark pill tooltip of the feed parts: the library Tooltip after a short delay on hover, at once on keyboard focus,
 * dismissed by Escape. The same as the list blocks' ListTip, but it shares no sheet with them (the feed row is drawn
 * before the list blocks' sheets, so it cannot depend on ListParts.css). Internal to the activity feed and notification blocks.
 */
export function FeedTip({ label, shortcut, children }: FeedTipProps) {
  return (
    <TooltipTrigger
      content={label}
      shortcut={shortcut ? <KbdKey size="2xs" surface="ink" label={shortcut} /> : undefined}
      theme="dark"
      pill
      side="top"
      align="center"
      openDelay={450}
      shareEscape
      wrapperClassName={styles.tipAnchor}
    >
      {children}
    </TooltipTrigger>
  );
}
