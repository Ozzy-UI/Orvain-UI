import { KbdKey } from '../../../KbdKey';
import styles from '@orvain/styles/components/blocks/kanban/KanbanParts/KanbanParts.module.css';

export interface KanbanKeyHintProps {
  /** What the left / right arrows do ("move column"). */
  column: string;
  /** What the up / down arrows do ("reorder"). */
  reorder: string;
  /** What Space does ("drop"). */
  drop: string;
  /** What Esc does ("cancel"). */
  cancel: string;
  /** The words on the Space and Esc keys. */
  keySpace: string;
  keyEsc: string;
}

/** KanbanKeyHint: the quiet bar that shows ← → ↑ ↓ Space Esc while a card is picked up with the keyboard (decorative; the live region says it aloud). Sits at the bottom of the board's scroll area. */
export function KanbanKeyHint({ column, reorder, drop, cancel, keySpace, keyEsc }: KanbanKeyHintProps) {
  return (
    <div className={styles.hintWrap}>
      <div className={styles.hint} aria-hidden="true">
        <span>
          <KbdKey size="xs" quiet label="←" />
          <KbdKey size="xs" quiet label="→" /> {column}
        </span>
        <span>
          <KbdKey size="xs" quiet label="↑" />
          <KbdKey size="xs" quiet label="↓" /> {reorder}
        </span>
        <span>
          <KbdKey size="xs" quiet label={keySpace} /> {drop}
        </span>
        <span>
          <KbdKey size="xs" quiet label={keyEsc} /> {cancel}
        </span>
      </div>
    </div>
  );
}
