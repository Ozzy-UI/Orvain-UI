import { useState } from 'react';
import { Tag } from '../../../Tag';
import { ShareListbox, type ShareListboxRow } from './ShareListbox';

export interface ChipMenuProps {
  /** The chip's text: "Can edit", "Anyone at Northwind". */
  text: string;
  /** The chip's accessible name when the text alone is not enough ("Jonas Lind: Can edit"). */
  name?: string;
  /** The listbox's name. */
  label: string;
  rows: ShareListboxRow[];
  onPick: (id: string) => void;
  side?: 'bottom' | 'top';
  align?: 'start' | 'end';
  narrow?: boolean;
  /** Used to put focus back after a change that re-renders the chip. */
  dataKey?: string;
}

/** A grey chip that opens a listbox (a role, or a part of the sentence "Anyone at Northwind can edit"). */
export function ChipMenu({ text, name, label, rows, onPick, side = 'bottom', align = 'start', narrow, dataKey }: ChipMenuProps) {
  const [trigger, setTrigger] = useState<HTMLButtonElement | null>(null);
  const [open, setOpen] = useState(false);
  return (
    <>
      <Tag
        variant="soft"
        shape="rounded"
        menu
        ref={(el) => setTrigger(el as HTMLButtonElement | null)}
        data-key={dataKey}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={name}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => {
          if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && !open) {
            e.preventDefault();
            setOpen(true);
          }
        }}
      >
        {text}
      </Tag>
      <ShareListbox
        open={open}
        anchor={trigger}
        label={label}
        rows={rows}
        side={side}
        align={align}
        narrow={narrow}
        onPick={onPick}
        onClose={(back) => {
          setOpen(false);
          if (back) trigger?.focus({ preventScroll: true });
        }}
      />
    </>
  );
}
