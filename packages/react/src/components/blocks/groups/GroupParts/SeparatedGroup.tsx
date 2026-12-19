import { ButtonGroup } from '../../../ButtonGroup';
import { type ToggleItem } from './GroupPartsKit';
export interface SeparatedGroupProps {
  labelledBy: string;
  items: readonly ToggleItem[];
  pressed: readonly string[];
  onToggle: (key: string) => void;
}


/** Separated pills 8px apart: the shared ButtonGroup (separated look) in the block's colours; each toggles on its own and a tick grows in when it is on. */
export function SeparatedGroup({
  labelledBy,
  items,
  pressed,
  onToggle,
}: SeparatedGroupProps) {
  return (
    <ButtonGroup
      aria-labelledby={labelledBy}
      look="separated"
      size={32}
      selection="multi"
      value={pressed}
      items={items.map((it) => ({ value: it.key, label: typeof it.label === 'string' ? it.label : undefined, 'aria-label': it.name }))}
      onPress={onToggle}
    />
  );
}
