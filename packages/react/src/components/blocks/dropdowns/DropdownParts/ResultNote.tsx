import { FlatButton } from '../../../FlatButton';
import { SavedNote } from '../../../SavedNote';

export interface ResultNoteProps {
  toast: { id: number; message: string; undo: boolean; undone: boolean } | null;
  undoLabel: string;
  onUndo: () => void;
}

/** What ran, under the button: the shared SavedNote `chip` with an optional Undo. */
export function ResultNote({ toast, undoLabel, onUndo }: ResultNoteProps) {
  if (!toast) return null;
  return (
    <SavedNote
      key={toast.id}
      variant="chip"
      label={<b>{toast.message}</b>}
      action={
        toast.undo ? (
          <FlatButton pill size="xs" variant="secondary" intent="neutral" leftIcon={false} rightIcon={false} onClick={onUndo}>
            {undoLabel}
          </FlatButton>
        ) : null
      }
    />
  );
}
