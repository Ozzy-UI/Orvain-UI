import { type ReactNode, type Ref } from 'react';
import { useControllableState } from '../../../../internal/useControllableState';
import { IconBase } from '../../../Icon/IconBase';
import { iconCheck, iconPopoverChevronDown } from '@orvain/icons';
import { DropdownMenuItem } from '../../../DropdownMenuItem';
import { Link } from '../../../Link';
import { clsx } from 'clsx';
import { useMenuButton } from '../ProfileMenu/useMenuButton';
import { floatingClass } from '../../../../internal/useFloating';
import cp from '@orvain/styles/components/blocks/overlay/Popover/ContextPopover.module.css';
import styles from '@orvain/styles/components/blocks/overlay/Popover/PopoverContent.module.css';

/** Opens upward, 8px above the link, start-aligned. */
const MENU_PLACEMENT = { side: 'top', align: 'start', offset: 8 } as const;

/** One choice of the Links Popover access menu, e.g. "Anyone with this link". */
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

/**
 * The Links Popover footer link as a WAI-ARIA APG menu button:
 * Enter / Space / ↓ open the menu on the first item, ↑ on the last;
 * ↑ ↓ Home End and type-ahead move inside it; Enter / Space pick a
 * `menuitemradio`, which closes the menu and returns focus to the link;
 * Escape closes it without leaving the popover. Built on the shared menu
 * button logic (ProfileMenu) and Selection List DropdownMenuItem rows.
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
  const mb = useMenuButton({ placement: MENU_PLACEMENT });
  const current = options.find((o) => o.id === value);

  const pick = (id: string) => {
    setValue(id);
    mb.close(true);
  };

  return (
    <div ref={mb.rootRef} className={styles.accessWrap}>
      <Link
        variant="standalone"
        ref={mb.triggerRef as unknown as Ref<HTMLButtonElement | HTMLAnchorElement>}
        className={cp.link!}
        leadingIcon="none"
        trailingIcon={<IconBase icon={iconPopoverChevronDown} size={16} />}
        data-action="access"
        aria-haspopup="menu"
        aria-expanded={mb.isOpen}
        aria-controls={mb.isOpen ? mb.menuId : undefined}
        onClick={mb.onTriggerClick}
        onKeyDown={mb.onTriggerKeyDown}
      >
        {current?.label ?? fallbackLabel}
      </Link>
      {mb.present ? (
        <div
          ref={mb.menuRef}
          id={mb.menuId}
          role="menu"
          tabIndex={-1}
          aria-label={menuLabel}
          className={clsx(floatingClass, styles.accessMenu)}
          onKeyDown={mb.onMenuKeyDown}
        >
          {options.map((o) => {
            const checked = o.id === value;
            return (
              <DropdownMenuItem
                key={o.id}
                role="menuitemradio"
                aria-checked={checked}
                label={o.label}
                spacing="sm"
                application="secondary"
                showLeading={false}
                showSubLabel={false}
                showCheckbox={false}
                showArrow={checked}
                swapArrow={<IconBase icon={iconCheck} size={16} strokeWidth={1.5} className={styles.accessCheck ?? ''} />}
                onClick={() => pick(o.id)}
              />
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
