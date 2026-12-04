import { type PointerEvent, type ReactNode, type RefObject } from 'react';
import { clsx } from 'clsx';
import type { SelectOnlyController } from '@orvain/utils';
import styles from '@orvain/styles/components/blocks/groups/GroupBlocks/GroupBlocks.module.css';
import dd from '@orvain/styles/components/blocks/dropdowns/DropdownBlocks/DropdownBlocks.module.css';
import { Hint, KeyFoot, Panel } from '../../dropdowns/DropdownParts';
import { ScrollFade } from '../../../ScrollFade';
import { GGlyph } from './GGlyph';

/** What `useSelectPop` hands its panel: the controller and the live state of the list. */
export interface SelectPop {
  ctrl: SelectOnlyController;
  labels: readonly string[];
  sel: number;
  active: number;
  /** The keyboard moved the highlight (not the pointer). */
  kb: boolean;
  listId: string;
  leaving: boolean;
  scrRef: RefObject<HTMLDivElement>;
  listRef: RefObject<HTMLDivElement>;
  glRef: RefObject<HTMLSpanElement>;
}

export interface SelectPanelProps {
  pop: SelectPop;
  title: string;
  /** The content of option `i` between the glyph slot and the check. */
  row: (index: number) => ReactNode;
  width?: number | undefined;
  /** Hang from the end of the anchor instead of its start. */
  end?: boolean | undefined;
  /** Four columns (glyph, text, code, check). */
  wide?: boolean | undefined;
  hints: { move: string; pick: string; close: string };
}

/**
 * The listbox of a select-only combobox (see `useSelectPop`): a card with one row per
 * option, a sliding highlight and a footer of keycaps; a bottom sheet in a narrow card.
 */
export function SelectPanel({ pop, title, row, width = 260, end, wide, hints }: SelectPanelProps) {
  const { ctrl, labels, sel, active, kb, listId, leaving, scrRef, listRef, glRef } = pop;
  return (
    <Panel
      leaving={leaving}
      width={width}
      sheetTitle={title}
      className={clsx(end && styles.panEnd, styles.sheetPanel)}
      scrimClassName={styles.sheetScrim}
      onScrim={() => ctrl.close(true)}
      onPointerDown={(e: PointerEvent) => {
        if ((e.target as HTMLElement).closest('[role="option"]')) e.preventDefault();
      }}
    >
      <ScrollFade ref={scrRef} edges="end" size={36} className={dd.scr}>
        {/* the options are not focusable on purpose: focus stays on the combobox (aria-activedescendant) */}
        <div
          ref={listRef}
          role="listbox"
          id={listId}
          aria-label={title}
          className={clsx(dd.gh, dd.lst)}
        >
          <span ref={glRef} className={dd.gl} aria-hidden="true" />
          {labels.map((l, i) => (
            // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/interactive-supports-focus
            <div
              key={l}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === sel}
              className={clsx(dd.opt, wide && styles.opt3, kb && i === active && dd.optKb)}
              onPointerMove={() => ctrl.setActive(i, false)}
              onClick={() => ctrl.commit(i, true)}
            >
              {row(i)}
              <GGlyph name="check" className={dd.ck} />
            </div>
          ))}
        </div>
      </ScrollFade>
      <KeyFoot className={dd.hintKeys}>
        <Hint keys={['↑', '↓']}>{hints.move}</Hint>
        <Hint keys={['↵']}>{hints.pick}</Hint>
        <Hint keys={['esc']}>{hints.close}</Hint>
      </KeyFoot>
    </Panel>
  );
}
