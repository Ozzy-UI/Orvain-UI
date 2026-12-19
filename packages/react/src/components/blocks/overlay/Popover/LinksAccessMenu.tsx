import { type ReactNode } from 'react';
import { useControllableState } from '../../../../internal/useControllableState';
import { IconBase } from '../../../Icon/IconBase';
import { iconChevronDown, iconGlobe } from '@orvain/icons';
import { IconTile } from '../../../IconTile';
import { ListRow } from '../../../ListRow';
import { DropdownMenuButton } from '../DropdownMenuButton';
import { linksStyles as lk } from '../LinksParts';

/** One choice of the Links Popover access menu, e.g. "Anyone with the link". */
export interface LinksPopoverAccessOption {
  /** Passed back to `onAccessValueChange`. */
  id: string;
  label: string;
}

interface LinksAccessMenuProps {
  options: LinksPopoverAccessOption[];
  /** Controlled value. */
  value?: string | undefined;
  /** Initial value when uncontrolled. */
  defaultValue?: string | undefined;
  /** Fires with the new value. */
  onValueChange?: (id: string) => void;
  /** Shown when no option matches `value`. */
  fallbackLabel: ReactNode;
  /** Accessible name of the menu. */
  menuLabel: string;
}

/** The access setting as the Links blocks draw it: one Card-style row, an icon square, the setting and a chevron. */
export function LinksAccessRow({ label, ...rest }: { label: ReactNode } & Record<string, unknown>) {
  return (
    <ListRow
      className={lk.acc}
      leading={<IconTile appearance="tone" intent="brand" size={28}><IconBase icon={iconGlobe} size={15} /></IconTile>}
      title={label}
      trailing={<IconBase icon={iconChevronDown} size={16} className={lk.chev} />}
      data-action="access"
      {...rest}
    />
  );
}

/**
 * The Links Popover access setting as a menu button: the shared DropdownMenuButton
 * (WAI-ARIA APG keys, Selection List rows) with the access row as the trigger and a
 * check on the chosen `menuitemradio`. Opens below the row.
 */
export function LinksAccessMenu({ options, value: valueProp, defaultValue, onValueChange, fallbackLabel, menuLabel }: LinksAccessMenuProps) {
  const [value, setValue] = useControllableState<string | undefined>({
    value: valueProp,
    defaultValue: defaultValue ?? undefined,
    onChange: (next) => {
      if (next !== undefined) onValueChange?.(next);
    },
    name: 'LinksAccessMenu value',
  });
  const current = options.find((o) => o.id === value);
  return (
    <DropdownMenuButton
      placement="bottom"
      popoverProps={{ align: 'start', 'aria-label': menuLabel }}
      trigger={
        <LinksAccessRow label={current?.label ?? fallbackLabel} />
      }
      items={options.map((o) => ({ key: o.id, label: o.label, checked: o.id === value, onSelect: () => setValue(o.id) }))}
    />
  );
}
