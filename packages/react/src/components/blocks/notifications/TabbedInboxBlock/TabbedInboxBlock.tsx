import { NotificationInbox, type NotificationInboxProps } from '../NotificationParts/NotificationInbox';

export type TabbedInboxBlockProps = Omit<NotificationInboxProps, 'variant'>;

/**
 * Tabbed inbox (Refined): the notification panel with its counts. “3 new” in the header, each tab (All, Mentions, Following) carrying its unread count on the sliding capsule, every count rolling when it changes. Rows are the Inbox rows: the dot is the control (click to mark read, hover a read row for a hollow ring that marks it unread), opening a row selects it and reads it, reactions are the emoji chips you can add yours to, a mention sits in a grey quote card with @Ana in brand ink. Snooze and Archive appear in a small pill in the row’s gutter on hover or focus (always on touch); both collapse the row and offer Undo.
 */
export function TabbedInboxBlock(props: TabbedInboxBlockProps) {
  return <NotificationInbox variant="tabbed" {...props} />;
}
