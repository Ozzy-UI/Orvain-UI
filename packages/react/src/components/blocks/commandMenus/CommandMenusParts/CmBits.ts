import { useEffect, useState, type KeyboardEvent } from 'react';
import type { CmBase, CmState, DDStore } from '@orvain/utils';
import { useStore } from '../../dropdowns/DropdownParts';

/** A controller and its snapshot; the controller is disposed with the view. */
export function useCmController<C extends CmBase<never> | CmBase>(
  make: () => C,
  onRun?: (key: string, sub?: string) => void,
): [C, C extends DDStore<infer S> ? S : CmState] {
  const [ctrl] = useState(make);
  ctrl.onRun = onRun;
  const s = useStore(ctrl as unknown as DDStore<CmState>);
  useEffect(() => () => ctrl.dispose(), [ctrl]);
  return [ctrl, s as never];
}

/** Arrow keys on a radio group: the next radio is picked and takes focus. */
export function cmRadioKeys<T>(
  e: KeyboardEvent<HTMLElement>,
  list: readonly T[],
  index: number,
  pick: (v: T) => void,
) {
  const d =
    e.key === 'ArrowRight' || e.key === 'ArrowDown'
      ? 1
      : e.key === 'ArrowLeft' || e.key === 'ArrowUp'
        ? -1
        : 0;
  if (!d) return;
  e.preventDefault();
  const group = e.currentTarget.parentElement;
  pick(list[(index + d + list.length) % list.length]!);
  requestAnimationFrame(() =>
    group?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus({ preventScroll: true }),
  );
}
