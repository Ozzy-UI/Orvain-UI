import {
  forwardRef,
  useEffect,
  useId,
  useMemo,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { clsx } from 'clsx';
import { enNavigationCommandMenu, enNavigationShared } from '@orvain/utils';
import type { KbdShortcutGroupItem } from '../KbdShortcutGroup';
import { LiveRegion } from '../LiveRegion';
import { useControllableState } from '../../internal/useControllableState';
import { useMessages } from '../../internal/useMessages';
import { CommandMenuSearch } from './CommandMenuSearch';
import { CommandMenuList } from './CommandMenuList';
import { CommandMenuGroup } from './CommandMenuGroup';
import { CommandMenuItem } from './CommandMenuItem';
import { CommandMenuEmpty } from './CommandMenuEmpty';
import { CommandMenuFooter } from './CommandMenuFooter';
import styles from '@orvain/styles/components/CommandMenu/CommandMenu.module.css';

export interface CommandMenuItemData {
  /** Unique within the menu. */
  id: string;
  title: string;
  subtitle?: string;
  meta?: ReactNode;
  lead?: ReactNode;
  keys?: string[];
  /** More words the filter matches. */
  keywords?: string[];
  disabled?: boolean;
}

export interface CommandMenuGroupData {
  label: string;
  items: CommandMenuItemData[];
}

export interface CommandMenuProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onSelect' | 'children'> {
  /** The options, in labelled groups. Leave unset and pass `children` to compose the parts yourself. */
  groups?: CommandMenuGroupData[];
  /** Controlled search text. */
  query?: string;
  /** Initial search text while uncontrolled. */
  defaultQuery?: string;
  onQueryChange?: (query: string) => void;
  /** Called with the option Enter or a click runs. */
  onSelect?: (item: CommandMenuItemData) => void;
  /** Called on Escape with an empty field (Escape clears the text first). */
  onClose?: () => void;
  /** Filter the groups by the text (title, subtitle, keywords). Off when the options are filtered elsewhere. Default true. */
  filter?: boolean;
  placeholder?: string;
  /** Accessible name of the field. Default `navigation.commandMenu.searchLabel`. */
  searchLabel?: string;
  /** Accessible name of the listbox. Default `navigation.commandMenu.listLabel`. */
  listLabel?: string;
  /** Empty title. Default "No results for “query”". */
  emptyTitle?: ReactNode;
  emptyDescription?: ReactNode;
  /** Footer hints; `false` hides the footer. */
  hints?: KbdShortcutGroupItem[] | false;
  /** Hints at the right end of the footer. */
  endHints?: KbdShortcutGroupItem[];
  /** The wider (760px) palette. */
  wide?: boolean;
  /** Compose the palette from the parts instead of `groups`. */
  children?: ReactNode;
}

const matches = (item: CommandMenuItemData, q: string) =>
  [item.title, item.subtitle ?? '', ...(item.keywords ?? [])].some((s) => s.toLowerCase().includes(q));

/**
 * CommandMenu — the ⌘K palette. A 580px card with a search field that owns
 * `role="combobox"`, a listbox of labelled groups (options are DropdownMenuItem rows
 * with `role="option"`), an empty state and a footer of keyboard hints. Typing filters
 * and sets the match in bold; ↑ ↓ Home End move the active option
 * (`aria-activedescendant`), Enter runs it, Escape clears and then closes. Pass
 * `children` instead of `groups` to compose it from `CommandMenuSearch`,
 * `CommandMenuList`, `CommandMenuGroup`, `CommandMenuItem`, `CommandMenuEmpty`
 * and `CommandMenuFooter`.
 */
export const CommandMenu = forwardRef<HTMLDivElement, CommandMenuProps>(
  (
    {
      groups,
      query: queryProp,
      defaultQuery,
      onQueryChange,
      onSelect,
      onClose,
      filter = true,
      placeholder,
      searchLabel,
      listLabel,
      emptyTitle,
      emptyDescription,
      hints,
      endHints,
      wide = false,
      className,
      children,
      ...rest
    },
    ref,
  ) => {
    const t = useMessages(enNavigationCommandMenu, enNavigationShared);
    const uid = useId();
    const lid = `${uid}-list`;
    const [query, setQuery] = useControllableState<string>({
      value: queryProp,
      defaultValue: defaultQuery ?? '',
      onChange: onQueryChange,
      name: 'CommandMenu query',
    });
    const q = query.trim().toLowerCase();
    const shown = useMemo(
      () =>
        (groups ?? [])
          .map((g) => ({ ...g, items: filter && q ? g.items.filter((it) => matches(it, q)) : g.items }))
          .filter((g) => g.items.length > 0),
      [groups, filter, q],
    );
    const flat = useMemo(() => shown.flatMap((g) => g.items), [shown]);
    const [act, setAct] = useState(0);
    useEffect(() => setAct(0), [q]);
    const active = flat[Math.min(act, flat.length - 1)];
    const optId = (it: CommandMenuItemData) => `${uid}-o-${it.id}`;

    if (!groups)
      return (
        <div ref={ref} className={clsx(styles.root, wide && styles.wide, className)} {...rest}>
          {children}
        </div>
      );

    const move = (to: number) => {
      if (!flat.length) return;
      let i = (to + flat.length) % flat.length;
      for (let n = 0; n < flat.length && flat[i]!.disabled; n++) i = (i + (to < act ? -1 : 1) + flat.length) % flat.length;
      setAct(i);
      document.getElementById(optId(flat[i]!))?.scrollIntoView?.({ block: 'nearest' });
    };
    const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'ArrowDown') move(act + 1);
      else if (e.key === 'ArrowUp') move(act - 1);
      else if (e.key === 'Home' && flat.length) move(0);
      else if (e.key === 'End' && flat.length) move(flat.length - 1);
      else if (e.key === 'Enter') {
        if (active && !active.disabled) onSelect?.(active);
      } else if (e.key === 'Escape') {
        if (query) setQuery('');
        else onClose?.();
      } else return;
      e.preventDefault();
    };

    let index = -1;
    return (
      <div ref={ref} className={clsx(styles.root, wide && styles.wide, className)} {...rest}>
        <CommandMenuSearch
          listId={lid}
          activeId={active ? optId(active) : undefined}
          aria-label={searchLabel ?? t('navigation.commandMenu.searchLabel')}
          placeholder={placeholder ?? t('navigation.commandMenu.searchPlaceholder')}
          value={query}
          onValueChange={setQuery}
          onKeyDown={onKeyDown}
        />
        {flat.length ? (
          <CommandMenuList id={lid} aria-label={listLabel ?? t('navigation.commandMenu.listLabel')}>
            {shown.map((g, gi) => (
              <CommandMenuGroup key={g.label} labelId={`${uid}-g${gi}`} label={g.label}>
                {g.items.map((it) => {
                  index += 1;
                  const i = index;
                  return (
                    <CommandMenuItem
                      key={it.id}
                      id={optId(it)}
                      title={it.title}
                      subtitle={it.subtitle}
                      query={query}
                      lead={it.lead}
                      meta={it.meta}
                      keys={it.keys}
                      disabled={!!it.disabled}
                      active={active === it}
                      onPointerMove={() => !it.disabled && act !== i && setAct(i)}
                      onPointerDown={(e) => e.preventDefault()}
                      onClick={() => !it.disabled && onSelect?.(it)}
                    />
                  );
                })}
              </CommandMenuGroup>
            ))}
          </CommandMenuList>
        ) : (
          <>
            <div role="listbox" id={lid} aria-label={listLabel ?? t('navigation.commandMenu.listLabel')} />
            <CommandMenuEmpty
              title={emptyTitle ?? t('navigation.commandMenu.noResultsFor', { query: query.trim() })}
              description={emptyDescription}
            />
          </>
        )}
        {hints !== false && ((hints?.length ?? 0) > 0 || (endHints?.length ?? 0) > 0) ? (
          <CommandMenuFooter hints={hints || []} endHints={endHints ?? []} />
        ) : null}
        <LiveRegion
          role="status"
          message={
            q
              ? t(flat.length === 1 ? 'navigation.shared.resultOne' : 'navigation.shared.resultOther', {
                  count: flat.length,
                })
              : ''
          }
        />
      </div>
    );
  },
);
CommandMenu.displayName = 'CommandMenu';
