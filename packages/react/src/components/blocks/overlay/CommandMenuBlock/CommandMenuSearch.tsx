import {
  type ChangeEvent,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  forwardRef,
  useImperativeHandle,
  useRef,
} from 'react';
import { clsx } from 'clsx';
import { keyToMove, moveIndex } from '@orvain/utils';
import { useControllableState } from '../../../../internal/useControllableState';
import { KbdKey } from '../../../KbdKey';
import { useCommandMenu } from './CommandMenuContext';
import { InfoCircleIcon, SearchIcon } from './CommandMenuFigmaIcons';
import { FieldEdgeButton } from '../../../../internal/FieldEdgeButton';
import { SearchField, type SearchFieldProps } from '../../../SearchField';
import { Tag } from '../../../Tag';
import styles from '@orvain/styles/components/blocks/overlay/CommandMenuBlock/CommandMenuBlock.module.css';

export type CommandMenuSearchVariant = 'bordered' | 'pill';

export interface CommandMenuSearchProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'children' | 'type' | 'value'> {
  variant?: CommandMenuSearchVariant;
  /** Controlled text, outside a CommandMenuBlock (inside one, the block owns the query). */
  value?: string;
  trailing?: ReactNode;
  showInfoButton?: boolean;
  onInfoClick?: () => void;
  shortcutLabel?: string;
  /** Figma Filled: a tag chip (active scope / filter) before the text. */
  tag?: string;
  /** Removes the tag — its × button, or Backspace in an empty field. */
  onTagRemove?: () => void;
  /** Accessible name of the search field. */
  label?: string;
  /** Figma Active / Filled: show a × clear button while there is text. */
  clearable?: boolean;
  /** Called after the clear button empties the field. */
  onClear?: () => void;
  /** Fires with the field's new text on every edit, after the native `onChange`. */
  onValueChange?: (value: string) => void;
}

/**
 * Search field of the command menu. Inside a CommandMenuBlock with a list it is
 * an APG combobox: it owns the query, ↑/↓ (Home/End) move the active option,
 * Enter runs it.
 */
export const CommandMenuSearch = forwardRef<HTMLInputElement, CommandMenuSearchProps>(
  (
    {
      variant = 'bordered',
      trailing,
      showInfoButton = false,
      onInfoClick,
      shortcutLabel,
      tag,
      onTagRemove,
      label = 'Search commands',
      clearable = true,
      onClear,
      placeholder = 'Search or jump to',
      className,
      value: valueProp,
      defaultValue,
      onChange,
      onValueChange,
      onKeyDown,
      // The field's height comes from the menu, not the input's `size`.
      size: _size,
      ...rest
    },
    ref,
  ) => {
    const ctx = useCommandMenu();
    const inputRef = useRef<HTMLInputElement>(null);
    useImperativeHandle(ref, () => inputRef.current!);

    // Standalone (outside a CommandMenuBlock) the field keeps its own text.
    const [ownValue, setOwnValue] = useControllableState({
      value: valueProp,
      defaultValue: String(defaultValue ?? ''),
      name: 'CommandMenuSearch value',
    });
    const value = ctx ? ctx.query : ownValue;
    const hasList = !!ctx?.listId;

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
      if (ctx) ctx.setQuery(e.target.value);
      else setOwnValue(e.target.value);
      onChange?.(e);
      onValueChange?.(e.target.value);
    };

    const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
      onKeyDown?.(e);
      if (e.defaultPrevented) return;
      // Footer hints: ← → move the tab selection, ⌘/Ctrl + ← → cycle the chips, ⌘/Ctrl + Enter opens.
      const root = e.currentTarget.closest<HTMLElement>('[role="dialog"]');
      const mod = e.metaKey || e.ctrlKey;
      if (root && (e.key === 'ArrowLeft' || e.key === 'ArrowRight') && (mod || e.currentTarget.value === '')) {
        const items = Array.from(
          root.querySelectorAll<HTMLElement>(mod ? '[aria-pressed]' : '[role="tab"]'),
        );
        if (items.length > 0 && !e.shiftKey && !e.altKey) {
          e.preventDefault();
          const cur = items.findIndex((t) =>
            t.getAttribute(mod ? 'aria-pressed' : 'aria-selected') === 'true',
          );
          const to = e.key === 'ArrowRight' ? 'next' : 'prev';
          items[moveIndex(to, cur, items.length, () => false, true)]!.click();
          return;
        }
      }
      if (e.key === 'Enter' && mod && ctx && !e.nativeEvent.isComposing) {
        if (ctx.runActive()) e.preventDefault();
        return;
      }
      if (e.key === 'Backspace' && tag && onTagRemove && e.currentTarget.value === '') {
        e.preventDefault();
        onTagRemove();
        return;
      }
      if (!ctx || !hasList) return;
      // ↑ / ↓ / Home / End move the active option; focus stays in the field.
      const to = keyToMove(e.key, 'vertical');
      if (to) {
        e.preventDefault();
        ctx.moveActive(to);
      } else if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
        if (ctx.runActive()) e.preventDefault();
      }
    };

    return (
      <SearchField
        ref={inputRef}
        className={clsx(
          styles.searchInput,
          variant === 'bordered' ? styles.searchInputBordered : styles.searchInputPill,
          className,
        )}
        hideActionButton
        clearable={clearable}
        {...(onClear ? { onClear } : {})}
        leftIcon={<SearchIcon size={18} className={styles.searchIcon} />}
        leading={
          tag && (
            <Tag
              variant="v1"
              appearance="stroke"
              className={styles.searchTag}
              {...(onTagRemove
                ? {
                    dismissible: true,
                    dismissAriaLabel: `Remove ${tag}`,
                    onDismiss: () => {
                      onTagRemove();
                      inputRef.current?.focus();
                    },
                  }
                : {})}
            >
              {tag}
            </Tag>
          )
        }
        placeholder={placeholder}
        aria-label={label}
        autoComplete="off"
        spellCheck={false}
        {...(hasList
          ? {
              role: 'combobox',
              'aria-expanded': ctx!.count > 0,
              'aria-controls': ctx!.listId,
              'aria-autocomplete': 'list' as const,
              'aria-activedescendant': ctx!.activeId ?? undefined,
            }
          : { role: 'searchbox' })}
        {...(rest as SearchFieldProps)}
        value={value}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        trailing={
          trailing ?? (
            <div className={styles.searchTrailing}>
              {shortcutLabel && <KbdKey label={shortcutLabel} />}
              {showInfoButton && (
                <FieldEdgeButton variant="inline" className={styles.searchInfoBtn} onClick={onInfoClick} aria-label="Info">
                  <InfoCircleIcon size={16} />
                </FieldEdgeButton>
              )}
            </div>
          )
        }
      />
    );
  },
);

CommandMenuSearch.displayName = 'CommandMenuSearch';
