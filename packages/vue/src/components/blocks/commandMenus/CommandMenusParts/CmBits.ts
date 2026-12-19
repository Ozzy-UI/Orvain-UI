import { onBeforeUnmount, type Ref } from 'vue';
import type { CmBase, CmState, DDStore } from '@orvain/utils';
import styles from '@orvain/styles/components/blocks/commandMenus/CommandMenus/CommandMenus.module.css';
import { useStore } from '../../dropdowns/DropdownParts';

/** A controller and its snapshot (a ref); the controller is disposed with the view. */
export function useCmController<C extends CmBase<never> | CmBase>(
  make: () => C,
  onRun?: (key: string, sub?: string) => void,
): [C, Readonly<Ref<C extends DDStore<infer S> ? S : CmState>>] {
  const ctrl = make();
  ctrl.onRun = onRun;
  const s = useStore(ctrl as unknown as DDStore<CmState>);
  onBeforeUnmount(() => ctrl.dispose());
  return [ctrl, s as never];
}

/** The attributes one option (a row) of a palette's listbox carries. */
export interface CmOptionProps {
  id: string;
  role: 'option';
  'aria-selected': boolean;
  'data-key': string;
  class: unknown[];
  /** `--cm-i`: the row's index, which staggers its entrance. */
  style: Record<string, number>;
  onPointermove: () => void;
  onPointerdown: (e: PointerEvent) => void;
  onClick: (e: MouseEvent) => void;
}

/** The attributes one option (a row) of a palette's listbox carries. */
export function cmOption(
  ctrl: CmBase<never> | CmBase,
  lid: string,
  s: CmState,
  row: { k: string },
  i: number,
  base: string = styles.mi!,
  extra?: string,
  /** The row's own action, drawn inside it as `[data-own]` (an option can't hold a button); the keyboard reaches it with the palette's own key. */
  onOwn?: () => void,
): CmOptionProps {
  return {
    id: `${lid}-${row.k}`,
    role: 'option',
    'aria-selected': i === s.act,
    'data-key': row.k,
    class: [base, i === s.act ? styles.act : undefined, extra],
    style: { '--cm-i': i },
    onPointermove: () => ctrl.setActive(i),
    onPointerdown: (e: PointerEvent) => {
      if (!(e.target as HTMLElement).closest('button')) e.preventDefault();
    },
    onClick: (e: MouseEvent) => {
      if ((e.target as HTMLElement).closest('[data-own]')) {
        onOwn?.();
        return;
      }
      ctrl.run(i);
    },
  };
}

/** The CommandMenuItem props of row `i` (the command option row): the pointer moves the active row, a click runs it.
 *  The list draws the sliding highlight, so the row keeps no fill of its own. */
export function cmItem(
  ctrl: CmBase<never> | CmBase,
  lid: string,
  s: CmState,
  row: { k: string },
  i: number,
  extra?: string,
  /** The row's own action, drawn inside it as `[data-own]`; the keyboard reaches it with the palette's own key. */
  onOwn?: () => void,
) {
  const { role: _role, 'aria-selected': selected, ...rest } = cmOption(ctrl, lid, s, row, i, styles.mi, extra, onOwn);
  return { ...rest, active: selected, activeFill: false };
}

/** Arrow keys on a radio group: the next radio is picked and takes focus. */
export function cmRadioKeys<T>(
  e: KeyboardEvent,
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
  const group = (e.currentTarget as HTMLElement).parentElement;
  pick(list[(index + d + list.length) % list.length]!);
  requestAnimationFrame(() =>
    group?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus({ preventScroll: true }),
  );
}

/** The one lead size per row size: 32 for a two-line row (title + subtitle), 28 for a one-line row;
 *  `chip` is the inline token lead, `hero` the resume card, `cell` the launcher tile. */
export const CM_LEAD_PX = { row: 28, two: 32, chip: 20, hero: 40, cell: 48 } as const;

/** The lead size of a row: 32 with a subtitle, 28 without. */
export const cmLeadPx = (twoLine: boolean | string | undefined | null): 28 | 32 =>
  twoLine ? CM_LEAD_PX.two : CM_LEAD_PX.row;
