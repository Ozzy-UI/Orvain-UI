import type { IconSource } from '@orvain/icons';
import { ToastChip } from '../../overlay/Toast/ToastChip';
import parts from '@orvain/styles/components/blocks/lists/ListParts/ListParts.module.css';

export interface FeedToastAction {
  label: string;
  icon?: IconSource;
  onClick: () => void;
}

export interface FeedToastProps {
  message: string;
  icon?: IconSource | undefined;
  actions?: FeedToastAction[] | undefined;
  /** How long it stays, in milliseconds. */
  ms?: number | undefined;
  onDone: () => void;
}

/** The base Toast chip (ink) at the foot of the card: a message, an optional glyph and up to two actions (Undo, View). Leaves after `ms`. Internal to the activity feed blocks. */
export function FeedToast({ message, icon, actions = [], ms = 3600, onDone }: FeedToastProps) {
  return <ToastChip className={parts.toast} title={message} icon={icon} action={actions} duration={ms} onDismiss={onDone} />;
}
