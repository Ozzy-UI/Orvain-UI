import { useId, useMemo, useRef, useState } from 'react';
import { filterSearchGroups, type ComboPlacement, type NavbarSearchGroup, type NavbarSearchItem } from '@orvain/utils';
import { useNavbarEnv } from './context';

export interface SearchComboOptions {
  groups: NavbarSearchGroup[];
  label: string;
  placement: ComboPlacement;
  /** The field the list hangs under. */
  anchor: () => HTMLElement | null;
  bar: () => HTMLElement | null;
  onPick: (item: NavbarSearchItem) => void;
  onEscape: () => void;
}

/**
 * An APG combobox over grouped results: the input keeps focus, arrows move the
 * active option (aria-activedescendant), Enter picks, Escape clears and then closes.
 * Returns the props for the block's own `<input>` and the list to render.
 */
export function useSearchCombo(o: SearchComboOptions) {
  const { t } = useNavbarEnv();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [act, setAct] = useState(0);
  const listId = useId();
  const filtered = useMemo(() => filterSearchGroups(o.groups, query), [o.groups, query]);
  const opts = useRef(o);
  opts.current = o;

  const inputProps = {
    role: 'combobox' as const,
    'aria-autocomplete': 'list' as const,
    'aria-expanded': open,
    'aria-controls': listId,
    'aria-activedescendant': open && filtered.flat.length ? `${listId}-${act}` : undefined,
    value: query,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      setQuery(e.target.value);
      setAct(0);
      setOpen(true);
    },
    onKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => {
      const n = filtered.flat.length;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (!open) return setOpen(true);
        if (n) setAct((a) => (a + (e.key === 'ArrowDown' ? 1 : -1) + n) % n);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const it = filtered.flat[act];
        if (open && it) opts.current.onPick(it);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        if (query) {
          setQuery('');
          setAct(0);
        } else opts.current.onEscape();
      }
    },
  };

  const listProps = {
    open,
    listId,
    label: o.label,
    placement: o.placement,
    anchor: o.anchor,
    bar: o.bar,
    query,
    filtered,
    act,
    onAct: setAct,
    onPick: (it: NavbarSearchItem) => opts.current.onPick(it),
    noneLabel: t('data.navbar.noResults', { query: query.trim() }),
  };
  return {
    inputProps,
    listProps,
    open: () => setOpen(true),
    close: () => {
      setOpen(false);
      setQuery('');
      setAct(0);
    },
    isOpen: open,
  };
}
