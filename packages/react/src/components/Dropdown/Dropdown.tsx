import { forwardRef, useId, useRef, type HTMLAttributes, type KeyboardEvent, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { focusMenuItem, handleMenuKeydown, setMenuRovingItem, enFormsShared } from '@orvain/utils';
import { iconChevronDown } from '@orvain/icons';
import { FieldTrigger, type FieldTriggerForcedState } from '../FieldTrigger';
import { FlatButton } from '../FlatButton';
import { usePresence } from '../../internal/usePresence';
import { floatingClass, useFloating } from '../../internal/useFloating';
import { useControllableState } from '../../internal/useControllableState';
import { useDismiss } from '../../internal/useDismiss';
import { useIsomorphicLayoutEffect } from '../../internal/useIsomorphicLayoutEffect';
import { useMessages } from '../../internal/useMessages';
import { GlideLayer, glideHostClass, useGlideHighlight } from '../../internal/useGlideHighlight';
import styles from '@orvain/styles/components/Dropdown/Dropdown.module.css';

/**
 * Figma "🖱️ State" axis. `hover` / `active` / `focused` also light up from
 * real pointer / keyboard interaction; the prop forces the visual
 * (Storybook / regression). `disabled` mirrors the native `disabled` prop.
 */
export type DropdownState =
  | 'default'
  | 'hover'
  | 'active'
  | 'focused'
  | 'disabled'
  | 'error';

/** `field` (default): the 48px field box. `quiet`: a small quiet Flat Button (28px, 12px text, a chevron that turns), as wide
 *  as its text, for a menu in a card header or a toolbar. The menu is then at least as wide as its rows. */
export type DropdownTriggerLook = 'field' | 'quiet';

export interface DropdownProps extends Pick<HTMLAttributes<HTMLElement>, 'aria-label'> {
  /** Custom trigger content. Defaults to the label/placeholder + chevron field. */
  trigger?: ReactNode;
  /** Header title text above the trigger. */
  label?: string;
  /** Trigger copy shown while nothing is selected. Default `forms.shared.selectAnOption` ("Select an option"). */
  placeholder?: string;
  /** How the trigger is drawn, see {@link DropdownTriggerLook}. Default `field`. `shadow` and the error state belong to the field. */
  triggerLook?: DropdownTriggerLook;
  /** Figma "Pill" axis — full-radius trigger + panel items. */
  pill?: boolean;
  /** Figma "Shadow" axis — adds the xs drop shadow on the trigger. */
  shadow?: boolean;
  /** Figma "State" axis — forces the visual state. */
  state?: DropdownState;
  disabled?: boolean;
  /** DropdownMenuItem rows rendered inside the floating menu. */
  children?: ReactNode;
  /** Fires whenever the menu opens/closes (controlled or uncontrolled). */
  onOpenChange?: (open: boolean) => void;
  /** Controlled open state. */
  open?: boolean;
  /** Uncontrolled initial open state. */
  defaultOpen?: boolean;
  /** One highlight layer glides to the hovered or focused row instead of each row painting its own
   *  hover surface (the motion of the website's pop menus). Off by default; no animation under
   *  `prefers-reduced-motion`. Keyboard focus still draws the row's ring. */
  glide?: boolean;
  /** Opens with the checked row (`aria-checked`) focused instead of the first. */
  focusSelected?: boolean;
  /** The trigger's whole accessible name (for example "Role: Designer"), replacing the shown text + `aria-label` pair. `quiet` look only. */
  triggerName?: string;
  className?: string;
}

/** Index of the checked row of a menu, or -1. */
const checkedIndex = (menu: HTMLElement) =>
  Array.from(menu.querySelectorAll('[role^="menuitem"]')).findIndex((el) => el.getAttribute('aria-checked') === 'true');

const forcedTriggerState: Partial<Record<DropdownState, FieldTriggerForcedState>> = {
  hover: 'hover',
  active: 'active',
  focused: 'focused',
};

/**
 * Dropdown — Figma "DropdownInput [1.0]". A labelled trigger button that
 * opens a floating `role="menu"` panel of {@link DropdownMenuItem} rows. Follows
 * the WAI-ARIA menu-button pattern: `aria-haspopup="menu"` +
 * `aria-expanded` on the trigger; Enter / Space / ArrowDown (or a click) open
 * on the first item, ArrowUp on the last; inside the menu ArrowUp / ArrowDown,
 * Home / End and typeahead move focus; Escape or choosing an item closes and
 * returns focus to the trigger; Tab or a press outside closes.
 */
export const Dropdown = forwardRef<HTMLButtonElement, DropdownProps>(
  (
    {
      trigger,
      label,
      placeholder: placeholderProp,
      triggerLook = 'field',
      pill = false,
      shadow = false,
      state = 'default',
      disabled = false,
      children,
      onOpenChange,
      open,
      defaultOpen = false,
      glide = false,
      focusSelected = false,
      triggerName,
      'aria-label': ariaLabel,
      className,
    },
    ref,
  ) => {
    const t = useMessages(enFormsShared);
    const placeholder = placeholderProp ?? t('forms.shared.selectAnOption');
    const generatedId = useId();
    const triggerId = `${generatedId}-dd-trigger`;
    const menuId = `${generatedId}-dd-menu`;

    const [openValue, setOpen] = useControllableState({
      value: open,
      defaultValue: defaultOpen,
      onChange: onOpenChange,
      name: 'Dropdown open',
    });
    const isOpen = openValue && !disabled;

    const rootRef = useRef<HTMLDivElement | null>(null);
    const triggerRef = useRef<HTMLButtonElement | null>(null);
    const menuRef = useRef<HTMLDivElement | null>(null);
    const { present: menuPresent } = usePresence(isOpen, menuRef);
    // 8px under the trigger, as wide as the component.
    useFloating({ open: menuPresent, anchor: rootRef, floating: menuRef, offset: 8 });
    /** Item to focus once the menu has rendered (APG menu button). */
    const pendingFocus = useRef<'first' | 'last' | null>(null);

    const setTriggerRef = (node: HTMLButtonElement | null) => {
      triggerRef.current = node;
      if (typeof ref === 'function') ref(node);
      else if (ref) (ref as React.MutableRefObject<HTMLButtonElement | null>).current = node;
    };

    const close = () => setOpen(false);

    const openWith = (focus: 'first' | 'last') => {
      if (isOpen && menuRef.current) {
        const at = focusSelected && focus === 'first' ? checkedIndex(menuRef.current) : -1;
        focusMenuItem(menuRef.current, at >= 0 ? at : focus);
        return;
      }
      pendingFocus.current = focus;
      setOpen(true);
    };

    // Roving tabindex + move focus into the menu once it has rendered.
    useIsomorphicLayoutEffect(() => {
      if (!isOpen || !menuRef.current) return;
      setMenuRovingItem(menuRef.current);
      if (pendingFocus.current) {
        const at = focusSelected && pendingFocus.current === 'first' ? checkedIndex(menuRef.current) : -1;
        focusMenuItem(menuRef.current, at >= 0 ? at : pendingFocus.current);
        pendingFocus.current = null;
      }
    });

    // Escape hands focus back to the trigger when it was inside the menu button;
    // a press outside leaves focus where the user put it.
    useDismiss({
      open: isOpen,
      ignore: [rootRef],
      onDismiss: (reason) => {
        const hadFocus = rootRef.current?.contains(document.activeElement) ?? false;
        close();
        if (reason === 'escape' && hadFocus) triggerRef.current?.focus();
      },
    });

    const handleTriggerKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
      if (disabled) return;
      if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openWith('first');
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        openWith('last');
      }
    };

    const handleMenuKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
      if (!menuRef.current) return;
      if (handleMenuKeydown(e.nativeEvent, menuRef.current)) return;
      if (e.key === 'Tab') close();
    };

    const glideLayer = useGlideHighlight(menuRef, glide, { items: '[role^="menuitem"]' }, [menuPresent]);

    const isDisabled = disabled || state === 'disabled';
    const isError = state === 'error';
    const accessibleName = ariaLabel ?? label ?? placeholder;
    const quiet = triggerLook === 'quiet';
    const toggle = () => {
      // Enter / Space are handled (and prevented) on keydown.
      if (isOpen) close();
      else openWith('first');
    };

    return (
      <div ref={rootRef} className={clsx(styles.root, quiet && styles.rootQuiet, className)} data-open={isOpen || undefined}>
        {/* Plain text, not a <label>: the menu button takes its name from it
            through aria-labelledby, and a <label for> would also make a press
            on the text open the menu. */}
        {label && (
          <span id={`${triggerId}-label`} className={styles.label}>
            {label}
          </span>
        )}

        {quiet ? (
          <FlatButton
            ref={setTriggerRef}
            id={triggerId}
            variant="quiet"
            size="3xs"
            pill={pill}
            leftIcon={false}
            chevron
            expanded={isOpen}
            {...(forcedTriggerState[state] ? { state: state === 'active' ? ('pressed' as const) : (state as 'hover' | 'focused') } : null)}
            disabled={isDisabled}
            aria-haspopup="menu"
            aria-controls={isOpen ? menuId : undefined}
            aria-label={triggerName ?? (trigger || ariaLabel ? accessibleName : undefined)}
            aria-labelledby={
              triggerName
                ? undefined
                : trigger || ariaLabel
                ? `${triggerId}-shown ${triggerId}` // what the trigger shows first, then its name (WCAG 2.5.3)
                : label
                  ? `${triggerId}-label ${triggerId}`
                  : undefined
            }
            onClick={toggle}
            onKeyDown={handleTriggerKeyDown}
          >
            <span id={`${triggerId}-shown`} className={styles.triggerShown}>
              {trigger ?? placeholder}
            </span>
          </FlatButton>
        ) : (
        <FieldTrigger
          ref={setTriggerRef}
          id={triggerId}
          size={48}
          className={clsx(styles.trigger, isError && styles.triggerError)}
          placeholder={placeholder}
          chevronIcon={iconChevronDown}
          pill={pill}
          shadow={shadow}
          state={isError ? 'error' : 'default'}
          {...(forcedTriggerState[state] ? { forcedState: forcedTriggerState[state] } : null)}
          disabled={isDisabled}
          haspopup="menu"
          expanded={isOpen}
          controls={menuId}
          aria-label={trigger ? accessibleName : undefined}
          aria-labelledby={
            trigger
              ? `${triggerId}-shown ${triggerId}` // what the trigger shows first, then its name (WCAG 2.5.3)
              : label
                ? `${triggerId}-label ${triggerId}`
                : undefined
          }
          onClick={toggle}
          onKeyDown={handleTriggerKeyDown}
        >
          {trigger ? (
            <span id={`${triggerId}-shown`} className={styles.triggerShown}>
              {trigger}
            </span>
          ) : null}
        </FieldTrigger>
        )}

        {menuPresent && (
          <div
            ref={menuRef}
            id={menuId}
            role="menu"
            // Focus lives on the items (APG menu); the menu itself is focusable
            // only from script, never a Tab stop.
            tabIndex={-1}
            aria-labelledby={label ? `${triggerId}-label` : undefined}
            aria-label={!label ? accessibleName : undefined}
            className={clsx(floatingClass, styles.menu, quiet && styles.menuQuiet, glide && glideHostClass)}
            data-glide={glide || undefined}
            onKeyDown={handleMenuKeyDown}
            onClick={(e) => {
              // A DropdownMenuItem click bubbles here — close the menu after selection
              // and hand focus back to the trigger (APG menu button).
              if ((e.target as HTMLElement).closest('button')) {
                close();
                triggerRef.current?.focus();
              }
            }}
          >
            {glide && <GlideLayer layerRef={glideLayer} />}
            {children}
          </div>
        )}
      </div>
    );
  },
);

Dropdown.displayName = 'Dropdown';
