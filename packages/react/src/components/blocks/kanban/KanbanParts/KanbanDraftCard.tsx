import { forwardRef, useId, type FormHTMLAttributes, type HTMLAttributes, type ReactNode } from 'react';
import { BareTextArea } from '../../../BareTextArea';
import { FlatButton } from '../../../FlatButton';
import { KanbanCard } from '../../../KanbanCard';
import { KbdKey } from '../../../KbdKey';
import { VisuallyHidden } from '../../../VisuallyHidden';
import { kanbanModKey } from './modKey';
import styles from '@orvain/styles/components/blocks/kanban/KanbanParts/KanbanParts.module.css';

export interface KanbanDraftCardProps extends Omit<HTMLAttributes<HTMLElement>, 'title' | 'children'>, Pick<FormHTMLAttributes<HTMLFormElement>, 'autoComplete'> {
  /** The column's id, written as `data-tb-draft` for the board's drag and draft code. */
  columnId: string;
  /** The card's name for screen readers ("New task in To do"). */
  label: string;
  title: string;
  onTitleChange: (title: string) => void;
  /** Placeholder and name of the title field ("Task title"). */
  titlePlaceholder: string;
  /** Enough is typed to add the card. */
  canAdd: boolean;
  /** The Add button or the shortcut was used; `keepOpen` for Mod+Enter (add another). */
  onAdd: (keepOpen: boolean) => void;
  onClose: () => void;
  /** The Add button's word ("Add"). */
  addLabel: string;
  /** The Add button's name for screen readers ("Add task"). */
  addAriaLabel?: string | undefined;
  /** The key drawn inside the Add button. Default: the platform's modifier and Enter (⌘↵). */
  addKey?: string | undefined;
  /** The word on the Esc key ("Esc"). */
  escLabel: string;
  /** The Esc key's name ("Close draft"). */
  closeLabel: string;
  /** The line next to the keys ("Add another"). */
  tip?: ReactNode | undefined;
  /** The keyboard help read once by screen readers; `{mod}` is already replaced. */
  help?: string | undefined;
  /** The pickers (priority, assignee, due, tags) under the title. */
  children?: ReactNode | undefined;
  /** The card is on a tinted board. Default `raised`. */
  surface?: 'raised' | 'tinted' | undefined;
}

/**
 * KanbanDraftCard: the card you type a new one into. A Kanban Card (draft) with a title field, a slot
 * for the pickers, the Esc key and an Add button that holds the ⌘↵ shortcut (its corner follows the key's,
 * not a full pill). The board keeps Enter / Escape and blur in its own key handler: pass them as `onKeyDown` / `onBlur`.
 */
export const KanbanDraftCard = forwardRef<HTMLElement, KanbanDraftCardProps>(function KanbanDraftCard(
  { columnId, label, title, onTitleChange, titlePlaceholder, canAdd, onAdd, onClose, addLabel, addAriaLabel, addKey, escLabel, closeLabel, tip, help, children, surface = 'raised', className, ...rest },
  ref,
) {
  const helpId = useId();
  const mod = kanbanModKey();
  return (
    <KanbanCard
      ref={ref}
      draft
      surface={surface}
      className={className}
      data-tb-draft={columnId}
      role="group"
      aria-label={label}
      {...rest}
    >
      <div className={styles.draftBody}>
        <BareTextArea
          className={styles.draftTitle}
          inheritFont
          inheritColor
          data-tb-draft-title=""
          minRows={1}
          placeholder={titlePlaceholder}
          aria-label={titlePlaceholder}
          aria-describedby={help ? helpId : undefined}
          autoComplete="off"
          spellCheck
          value={title}
          onValueChange={onTitleChange}
        />
        {children}
        <div className={styles.draftActions} data-tb-draft-row="">
          <span className={styles.draftTip} aria-hidden="true" {...(canAdd ? { 'data-has': '' } : {})}>
            {tip}
          </span>
          <KbdKey interactive size="xs" label={escLabel} aria-label={closeLabel} aria-keyshortcuts="Escape" onClick={onClose} />
          <FlatButton
            variant="primary"
            intent="neutral"
            size="2xs"
            leftIcon={false}
            rightIcon={false}
            aria-disabled={!canAdd || undefined}
            aria-keyshortcuts="Enter"
            {...(addAriaLabel ? { 'aria-label': addAriaLabel } : {})}
            onClick={() => onAdd(false)}
          >
            {addLabel}
            <KbdKey size="xs" surface="ink" label={addKey ?? `${mod.glyph}↵`} className={styles.addKey} aria-hidden="true" />
          </FlatButton>
        </div>
        {help && (
          <VisuallyHidden as="p" id={helpId}>
            {help.replace('{mod}', mod.word)}
          </VisuallyHidden>
        )}
      </div>
    </KanbanCard>
  );
});
