import { iconUndo } from '@orvain/icons';
import { enDataLists } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { ToastChip } from '../../overlay/Toast/ToastChip';
import styles from '@orvain/styles/components/blocks/lists/ListParts/ListParts.module.css';

const TOAST_MS = 5000;

/** The base Toast chip (ink) floating over the card's foot, spaced by tokens, with a message and Undo; it leaves after five seconds. Internal to the list blocks. */
export interface ListToastProps {
  message: string;
  /** Shows the Undo button. */
  undoable?: boolean;
  onUndo?: () => void;
  /** The five seconds are up. */
  onDone: () => void;
}

export function ListToast({ message, undoable = false, onUndo, onDone }: ListToastProps) {
  const t = useMessages(enDataLists);
  return (
    <ToastChip
      className={styles.toast}
      status="success"
      title={message}
      duration={TOAST_MS}
      onDismiss={onDone}
      action={undoable ? { label: t('data.lists.undo'), icon: iconUndo, onClick: () => onUndo?.() } : undefined}
    />
  );
}
