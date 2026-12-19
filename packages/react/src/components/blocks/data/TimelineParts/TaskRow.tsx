import { forwardRef, useId, useRef, type HTMLAttributes, type KeyboardEvent, type ReactNode } from 'react';
import { useIsomorphicLayoutEffect } from '../../../../internal/useIsomorphicLayoutEffect';
import { clsx } from 'clsx';
import { focusMenuItem, handleMenuKeydown, setMenuRovingItem } from '@orvain/utils';
import { iconCheck, iconClock, iconMoreHorizontal, type IconSource } from '@orvain/icons';
import { Avatar, type PersonaId } from '../../../Avatar';
import { Badge } from '../../../Badge';
import { Checkbox } from '../../../Checkbox';
import { DropdownMenuItem } from '../../../DropdownMenuItem';
import { FlatButton } from '../../../FlatButton';
import { Fold } from '../../../Fold';
import { IconBase } from '../../../Icon/IconBase';
import { IconButton } from '../../../IconButton';
import { Menu } from '../../../Menu';
import { ProgressRing } from '../../../ProgressRing';
import { VisuallyHidden } from '../../../VisuallyHidden';
import { useControllableState } from '../../../../internal/useControllableState';
import { useDismiss } from '../../../../internal/useDismiss';
import { floatingClass, useFloating } from '../../../../internal/useFloating';
import { usePresence } from '../../../../internal/usePresence';
import styles from '@orvain/styles/components/blocks/data/TimelineParts/TaskRow.module.css';

export interface TaskRowSubtask {
  label: string;
  done?: boolean;
}

export interface TaskRowMenuItem {
  id: string;
  label: string;
  icon?: IconSource;
  /** Draws the row in the error colour (delete). */
  destructive?: boolean;
  disabled?: boolean;
}

export interface TaskRowAssignee {
  name: string;
  src?: string;
  persona?: PersonaId;
  initials?: string;
  online?: boolean;
}

export interface TaskRowProps extends Omit<HTMLAttributes<HTMLElement>, 'title' | 'children' | 'onChange'> {
  /** The task's words. Text, or any node (then give `checkboxLabel`). Without one the row shows only its description. */
  title?: ReactNode;
  /** A second, quieter line under the title (the task's body text). */
  description?: ReactNode;
  /** `false` drops the checkbox (a row that only reads). Default true. */
  checkbox?: boolean;
  /** Spoken name of the checkbox when the title is not text. */
  checkboxLabel?: string | undefined;
  /** Extra items at the end of the meta line (a Badge). */
  badges?: ReactNode;
  /** Checked: the title is struck through and muted. */
  done?: boolean;
  onDoneChange?: (done: boolean) => void;
  /** Due label ("Today"): a soft Badge. */
  due?: string | undefined;
  /** Due soon: the Badge takes the warning tone. */
  dueSoon?: boolean;
  /** A second meta Badge with a clock ("30 min"). */
  meta?: string | undefined;
  /** What shows with a tick while done ("Done 10:30"). */
  doneNote?: string | undefined;
  subtasks?: TaskRowSubtask[];
  /** Controlled: the subtask list is open. */
  subtasksOpen?: boolean | undefined;
  defaultSubtasksOpen?: boolean;
  onSubtasksOpenChange?: (open: boolean) => void;
  onSubtaskChange?: (index: number, done: boolean) => void;
  /** Spoken name of the subtask toggle. Default "{done} of {total} subtasks". */
  subtasksLabel?: string;
  assignee?: TaskRowAssignee | undefined;
  /** Extra IconButtons for the row actions (shown on hover and focus). */
  actions?: ReactNode;
  /** Rows of the ⋯ menu. Without them there is no menu button. */
  menuItems?: TaskRowMenuItem[];
  onMenuSelect?: (id: string) => void;
  /** Name of the ⋯ button. Default "More actions for {title}". */
  menuLabel?: string;
  /** Controlled: the menu is open. */
  menuOpen?: boolean | undefined;
  defaultMenuOpen?: boolean;
  onMenuOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  /** Forces the look of a state (stories, regression). */
  state?: 'default' | 'hover' | 'focus';
  as?: 'li' | 'div';
  className?: string;
}

/**
 * TaskRow — one task: a real Checkbox, the title, meta Badges (due, due soon, a ring with
 * the subtask count), the assignee, row actions shown on hover or focus and a ⋯ menu
 * (Menu + DropdownMenuItem, placed with useFloating). Subtasks are real checkboxes.
 */
export const TaskRow = forwardRef<HTMLElement, TaskRowProps>(
  (
    {
      title,
      description,
      checkbox = true,
      checkboxLabel,
      badges,
      done = false,
      onDoneChange,
      due,
      dueSoon = false,
      meta,
      doneNote,
      subtasks = [],
      subtasksOpen,
      defaultSubtasksOpen = false,
      onSubtasksOpenChange,
      onSubtaskChange,
      subtasksLabel,
      assignee,
      actions,
      menuItems = [],
      onMenuSelect,
      menuLabel,
      menuOpen: menuOpenProp,
      defaultMenuOpen = false,
      onMenuOpenChange,
      disabled = false,
      state = 'default',
      as: Tag = 'li',
      className,
      ...rest
    },
    ref,
  ) => {
    const uid = useId();
    const label = checkboxLabel ?? (typeof title === 'string' ? title : '');
    const subsId = `${uid}-subs`;
    const menuId = `${uid}-menu`;
    const subDone = subtasks.filter((s) => s.done).length;
    const [open, setOpen] = useControllableState({
      value: subtasksOpen,
      defaultValue: defaultSubtasksOpen,
      onChange: onSubtasksOpenChange,
      name: 'TaskRow subtasksOpen',
    });
    const [menuOpen, setMenuOpen] = useControllableState({
      value: menuOpenProp,
      defaultValue: defaultMenuOpen,
      onChange: onMenuOpenChange,
      name: 'TaskRow menuOpen',
    });

    const triggerRef = useRef<HTMLButtonElement | null>(null);
    const menuRef = useRef<HTMLDivElement | null>(null);
    const pendingFocus = useRef<'first' | 'last' | null>(null);
    const isOpen = menuOpen && !disabled && menuItems.length > 0;
    const { present } = usePresence(isOpen, menuRef);
    useFloating({ open: present, anchor: triggerRef, floating: menuRef, offset: 4, side: 'bottom', align: 'end' });

    useDismiss({
      open: isOpen,
      ignore: [menuRef, triggerRef],
      onDismiss: (reason) => {
        const hadFocus = menuRef.current?.contains(document.activeElement) ?? false;
        setMenuOpen(false);
        if (reason === 'escape' && hadFocus) triggerRef.current?.focus();
      },
    });

    // Roving tabindex and the first focus, once the menu is in the DOM.
    useIsomorphicLayoutEffect(() => {
      if (!isOpen || !menuRef.current) return;
      setMenuRovingItem(menuRef.current);
      if (pendingFocus.current) {
        focusMenuItem(menuRef.current, pendingFocus.current);
        pendingFocus.current = null;
      }
    });

    const openWith = (which: 'first' | 'last') => {
      pendingFocus.current = which;
      setMenuOpen(true);
    };
    const onTriggerKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        openWith('first');
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        openWith('last');
      }
    };
    const onMenuKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
      if (!menuRef.current) return;
      if (handleMenuKeydown(e.nativeEvent, menuRef.current)) return;
      if (e.key === 'Tab') setMenuOpen(false);
    };
    const select = (item: TaskRowMenuItem) => {
      setMenuOpen(false);
      triggerRef.current?.focus();
      onMenuSelect?.(item.id);
    };

    return (
      <Tag
        ref={ref as never}
        {...rest}
        className={clsx(
          styles.root,
          done && styles.done,
          disabled && styles.disabled,
          state === 'hover' && styles.forceHover,
          state === 'focus' && styles.forceFocus,
          isOpen && styles.menuOpen,
          className,
        )}
        {...(Tag === 'div' ? { role: 'listitem' } : {})}
      >
        {checkbox ? (
          <span className={styles.check}>
            <Checkbox
              brand
              checked={done}
              disabled={disabled}
              aria-label={label}
              onCheckedChange={(next) => onDoneChange?.(next)}
            />
          </span>
        ) : (
          <span aria-hidden="true" />
        )}
        <div className={styles.main}>
          {title != null && title !== '' ? <p className={styles.title}>{title}</p> : null}
          {description != null ? <div className={styles.desc}>{description}</div> : null}
          {due || meta || badges || subtasks.length > 0 || (done && doneNote) ? (
            <div className={styles.meta}>
              {due ? (
                <Badge appearance="soft" intent={dueSoon ? 'warning' : 'neutral'} size="2xs" pill>
                  {due}
                </Badge>
              ) : null}
              {meta ? (
                <Badge
                  appearance="soft"
                  intent="neutral"
                  size="2xs"
                  pill
                  leadingIcon={<IconBase icon={iconClock} size={12} aria-hidden="true" />}
                >
                  {meta}
                </Badge>
              ) : null}
              {badges}
              {subtasks.length > 0 ? (
                <FlatButton
                  variant="soft"
                  intent={subDone === subtasks.length ? 'success' : 'neutral'}
                  size="2xs"
                  pill
                  leftIcon={false}
                  rightIcon={false}
                  swapLeftIcon={<ProgressRing value={(subDone / subtasks.length) * 100} size={12} strokeWidth={2} intent="ink" />}
                  aria-expanded={open}
                  aria-controls={subsId}
                  aria-label={subtasksLabel ?? `${subDone} of ${subtasks.length} subtasks`}
                  disabled={disabled}
                  onClick={() => setOpen(!open)}
                >
                  {`${subDone} / ${subtasks.length}`}
                </FlatButton>
              ) : null}
              {done && doneNote ? (
                <span className={styles.doneNote}>
                  <IconBase icon={iconCheck} size={14} aria-hidden="true" />
                  {doneNote}
                </span>
              ) : null}
            </div>
          ) : null}
          {subtasks.length > 0 ? (
            <Fold open={open} id={subsId} className={styles.subs}>
              <ul className={styles.subList}>
                {subtasks.map((s, i) => (
                  <li key={i} className={clsx(styles.sub, s.done && styles.subDone)}>
                    <Checkbox
                      brand
                      checked={!!s.done}
                      disabled={disabled}
                      label={s.label}
                      onCheckedChange={(next) => onSubtaskChange?.(i, next)}
                    />
                  </li>
                ))}
              </ul>
            </Fold>
          ) : null}
        </div>
        <div className={styles.end}>
          {assignee ? (
            <span title={assignee.name}>
              <Avatar
                size={24}
                variant={assignee.persona ? 'memoji' : assignee.src ? 'image' : 'text'}
                {...(assignee.persona ? { persona: assignee.persona } : {})}
                {...(assignee.src ? { src: assignee.src } : {})}
                name={assignee.name}
                {...(assignee.initials ? { initials: assignee.initials } : {})}
                {...(assignee.online ? { presence: 'online' as const } : {})}
                aria-hidden="true"
                alt=""
              />
              <VisuallyHidden>{`Assigned to ${assignee.name}`}</VisuallyHidden>
            </span>
          ) : null}
          {actions || menuItems.length > 0 ? (
            <span className={styles.actions}>
              {actions}
              {menuItems.length > 0 ? (
                <IconButton
                  ref={triggerRef}
                  shape="round"
                  look="tertiary"
                  size={28}
                  icon={iconMoreHorizontal}
                  disabled={disabled}
                  aria-haspopup="menu"
                  aria-expanded={isOpen}
                  aria-controls={isOpen ? menuId : undefined}
                  aria-label={menuLabel ?? `More actions for ${label || 'task'}`}
                  onClick={() => (isOpen ? setMenuOpen(false) : openWith('first'))}
                  onKeyDown={onTriggerKeyDown}
                />
              ) : null}
            </span>
          ) : null}
        </div>
        {present ? (
          <Menu
            ref={menuRef}
            id={menuId}
            className={clsx(floatingClass, styles.menu)}
            aria-label={menuLabel ?? `Actions for ${label || 'task'}`}
            tabIndex={-1}
            onKeyDown={onMenuKeyDown}
          >
            {menuItems.map((item) => (
              <DropdownMenuItem
                key={item.id}
                label={item.label}
                showSubLabel={false}
                showCheckbox={false}
                application={item.destructive ? 'error' : 'secondary'}
                disabled={!!item.disabled}
                {...(item.icon ? { leading: <IconBase icon={item.icon} size={16} /> } : {})}
                tabIndex={-1}
                onClick={() => select(item)}
              />
            ))}
          </Menu>
        ) : null}
      </Tag>
    );
  },
);
TaskRow.displayName = 'TaskRow';
