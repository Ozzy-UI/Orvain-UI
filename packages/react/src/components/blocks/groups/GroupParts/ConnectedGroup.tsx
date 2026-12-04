import { forwardRef } from 'react';
import { clsx } from 'clsx';
import { ButtonGroup } from '../../../ButtonGroup';
import styles from '@orvain/styles/components/blocks/groups/GroupBlocks/GroupBlocks.module.css';
import { type ToggleItem } from './GroupPartsKit';
import { GGlyph } from './GGlyph';

/**
 * A connected group: the shared ButtonGroup (bordered, dividers, outer corners round) in the
 * block's colours. Every cell is a button with `aria-pressed`; pressing one reports its key and
 * the block decides whether several can be on.
 */
export interface ConnectedGroupProps {
  label: string;
  items: readonly ToggleItem[];
  pressed: readonly string[];
  onToggle: (key: string) => void;
  full?: boolean;
  icons?: boolean;
  square?: boolean;
  className?: string;
}

export const ConnectedGroup = forwardRef<HTMLDivElement, ConnectedGroupProps>(({ label, items, pressed, onToggle, full, icons, square, className }, ref) => {
  const byKey = (key: string) => items.find((it) => it.key === key);
  return (
    <ButtonGroup
      ref={ref}
      className={clsx(styles.bg, className)}
      label={label}
      items={items.map((it) => ({ value: it.key, 'aria-label': it.name, keyshortcuts: it.keyshortcuts }))}
      selection="multi"
      value={pressed}
      full={full}
      iconOnly={icons || square}
      onPress={onToggle}
      renderItem={(item) => {
        const it = byKey(item.value);
        return (
          <>
            {it?.glyph ? <GGlyph name={it.glyph} /> : null}
            {it?.label}
          </>
        );
      }}
    />
  );
});

ConnectedGroup.displayName = 'ConnectedGroup';
