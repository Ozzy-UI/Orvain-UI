import type { ButtonHTMLAttributes, MouseEvent } from 'react';
import { clsx } from 'clsx';
import type { DDAction } from '@orvain/utils';
import styles from '@orvain/styles/components/blocks/dropdowns/DropdownBlocks/DropdownBlocks.module.css';
import { DropdownMenuItem } from '../../../DropdownMenuItem';
import { TagPill } from './TagPill';
import { Gl } from './Gl';
import { Match } from './Match';
import { Square } from './Square';

export interface ActionRowProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'role' | 'children' | 'type'
> {
  action: DDAction;
  query?: string;
  role: 'menuitem' | 'option';
  index: number;
  selected?: boolean;
  kb?: boolean;
}

/**
 * A Take action row (DropdownMenuItem, rowSize 44): a solid square, the title (with a tag),
 * a description line and the arrow. As an `option` it never takes focus (the field keeps it).
 */
export function ActionRow({
  action,
  query = '',
  role,
  index,
  selected,
  kb,
  className,
  onMouseDown,
  disabled,
  ...rest
}: ActionRowProps) {
  return (
    <DropdownMenuItem
      rowSize={44}
      roomy
      wrap
      label={
        <span className={styles.t}>
          <Match text={action.title} query={query} />
        </span>
      }
      {...(action.tag ? { tag: <TagPill tint="acc">{action.tag}</TagPill> } : {})}
      {...(action.description ? { secondLine: <Match text={action.description} query={query} /> } : {})}
      showSubLabel={false}
      showCheckbox={false}
      bare
      leading={<Square tone={action.tone} glyph={action.glyph} />}
      trailing={<Gl name="right" className={styles.go} />}
      role={role}
      data-key={action.key}
      data-i={index}
      aria-selected={role === 'option' ? !!selected : undefined}
      className={clsx(styles.act, kb && styles.actKb, className)}
      {...(role === 'option' ? { tabIndex: -1 } : {})}
      onMouseDown={(e: MouseEvent<HTMLButtonElement>) => {
        if (role === 'option') e.preventDefault();
        onMouseDown?.(e);
      }}
      {...(disabled !== undefined ? { disabled } : {})}
      {...rest}
    />
  );
}
