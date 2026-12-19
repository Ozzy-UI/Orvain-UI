import type { ReactNode } from 'react';
import { iconChevronDown } from '@orvain/icons';
import { Badge } from '../../../Badge';
import { FlatButton } from '../../../FlatButton';
import { IconBase } from '../../../Icon/IconBase';
import { KanbanMenu, type KanbanMenuItem } from './KanbanMenu';
import styles from '@orvain/styles/components/blocks/kanban/KanbanParts/KanbanParts.module.css';

export interface KanbanFilterButtonProps {
  /** The words on the button ("Assignee"). */
  label: string;
  /** How many choices are on. Shown as a soft Badge when above 0. */
  count?: number | undefined;
  /** The button's name for screen readers, e.g. "Assignee, 2 selected". Default: `label`. */
  buttonLabel?: string | undefined;
  /** A glyph before the words. */
  icon?: ReactNode | undefined;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The menu's name for screen readers. Default: `label`. */
  menuLabel?: string | undefined;
  heading?: string | undefined;
  items: KanbanMenuItem[];
  align?: 'start' | 'end' | undefined;
}

/** KanbanFilterButton: a pill Flat Button (normal case, a soft count Badge) that opens a Kanban Menu. Put a few in a `kanbanFilterRowClass` row; on a phone the row scrolls sideways. */
export function KanbanFilterButton({ label, count = 0, buttonLabel, icon, open, onOpenChange, menuLabel, heading, items, align = 'start' }: KanbanFilterButtonProps) {
  return (
    <KanbanMenu
      open={open}
      onOpenChange={onOpenChange}
      label={menuLabel ?? label}
      heading={heading}
      items={items}
      align={align}
      trigger={
        <FlatButton
          pill
          variant="tertiary"
          intent="neutral"
          size="xs"
          leftIcon={false}
          rightIcon={false}
          {...(icon != null ? { swapLeftIcon: icon } : {})}
          swapRightIcon={<IconBase icon={iconChevronDown} size={14} strokeWidth={1.6} className={styles.filterChevron} />}
          aria-label={buttonLabel ?? label}
          onClick={() => onOpenChange(!open)}
        >
          {label}
          {count > 0 && (
            <Badge appearance="soft" intent="neutral" size="2xs" pill>
              {count}
            </Badge>
          )}
        </FlatButton>
      }
    />
  );
}

/** The class of the row that holds the filter buttons (wraps; scrolls sideways on a phone). */
export const kanbanFilterRowClass = styles.filterRow!;
