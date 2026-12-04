import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { iconSearch } from '@orvain/icons';
import { BareInput } from '../BareInput';
import { IconBase } from '../Icon/IconBase';
import styles from '@orvain/styles/components/CommandMenu/CommandMenu.module.css';

export interface CommandMenuSearchProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'value' | 'defaultValue'> {
  /** Controlled text (pair with `onValueChange`). */
  value?: string;
  /** Initial text while uncontrolled. */
  defaultValue?: string;
  /** Fires with the new text on every edit. */
  onValueChange?: (value: string) => void;
  /** Id of the listbox the field drives (`aria-controls`). */
  listId: string;
  /** Id of the active option (`aria-activedescendant`). */
  activeId?: string | undefined;
  /** The leading glyph. Default the search icon. */
  icon?: ReactNode;
  /** Content between the glyph and the field (a scope token). */
  before?: ReactNode;
  /** Content after the field (a Cancel button). */
  after?: ReactNode;
  /** Class of the header row (the field takes `className`). */
  headerClassName?: string | undefined;
}

/** The search header: a glyph and a bare 38px field at 15.5/500 that owns `role="combobox"`. */
export const CommandMenuSearch = forwardRef<HTMLInputElement, CommandMenuSearchProps>(
  ({ listId, activeId, icon, before, after, headerClassName, className, ...rest }, ref) => (
    <div className={clsx(styles.search, headerClassName)}>
      <span className={styles.searchIcon} aria-hidden="true">
        {icon ?? <IconBase icon={iconSearch} size={18} />}
      </span>
      {before}
      <BareInput
        ref={ref}
        className={clsx(styles.input, className)}
        type="text"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded="true"
        aria-controls={listId}
        aria-activedescendant={activeId}
        autoComplete="off"
        spellCheck={false}
        {...rest}
      />
      {after}
    </div>
  ),
);
CommandMenuSearch.displayName = 'CommandMenuSearch';
