import { Fragment, type KeyboardEvent, type RefObject } from 'react';
import { clsx } from 'clsx';
import type { MenuController } from '@orvain/utils';
import styles from '@orvain/styles/components/blocks/groups/GroupBlocks/GroupBlocks.module.css';
import dd from '@orvain/styles/components/blocks/dropdowns/DropdownBlocks/DropdownBlocks.module.css';
import { GlideHost, Hint, KeyFoot, Panel } from '../../dropdowns/DropdownParts';
import { DropdownMenuItem } from '../../../DropdownMenuItem';
import { MenuSeparator } from '../../../Menu';
import { ScrollFade } from '../../../ScrollFade';
import { GGlyph } from './GGlyph';
import type { MenuPopItem } from './GroupPartsKit';

/** What `useMenuPop` hands its panel: the controller and the live state of the menu. */
export interface MenuPop {
  ctrl: MenuController;
  items: readonly MenuPopItem[];
  menuId: string;
  leaving: boolean;
  scrRef: RefObject<HTMLDivElement>;
  menuRef: RefObject<HTMLDivElement>;
  /** The menu's keys: hotkeys, then the controller's. */
  onMenuKey: (e: KeyboardEvent) => void;
}

export interface MenuPanelProps {
  pop: MenuPop;
  title: string;
  width?: number | undefined;
  /** Hang from the end of the anchor instead of its start. */
  end?: boolean | undefined;
  hints: { move: string; run: string; close: string };
}

/**
 * The menu of a menu button (see `useMenuPop`): a card of DropdownMenuItem rows (glyph or
 * face, title and a line under it, keycaps or a check; bare over the sliding highlight); a
 * bottom sheet in a narrow card.
 */
export function MenuPanel({ pop, title, width = 260, end, hints }: MenuPanelProps) {
  const { ctrl, items, menuId, leaving, scrRef, menuRef, onMenuKey } = pop;
  let n = -1;
  return (
    <Panel
      leaving={leaving}
      width={width}
      sheetTitle={title}
      className={clsx(end && styles.panEnd, styles.sheetPanel)}
      scrimClassName={styles.sheetScrim}
      onScrim={() => ctrl.close(true)}
      onKeyDown={onMenuKey}
    >
      <ScrollFade ref={scrRef} edges="end" size={36} className={dd.scr}>
        <GlideHost itemSelector='[role^="menuitem"]' follow className={dd.lst}>
          <div ref={menuRef} role="menu" id={menuId} aria-label={title} className={dd.gh}>
            {items.map((it) => {
              n += 1;
              const i = n;
              return (
                <Fragment key={it.key}>
                  {it.sep ? <MenuSeparator className={styles.sep} /> : null}
                  <DropdownMenuItem
                    rowSize={36}
                    roomy
                    wrap
                    bare
                    className={clsx(styles.mrow, it.lead != null && styles.mrowFace, it.danger && styles.danger)}
                    label={it.node}
                    typeaheadLabel={it.label}
                    showLeading={it.lead != null || it.glyph != null}
                    leading={it.lead ?? (it.glyph ? <GGlyph name={it.glyph} /> : undefined)}
                    {...(it.desc != null ? { secondLine: it.desc } : {})}
                    {...(it.danger ? { application: 'error' as const } : {})}
                    showCheckbox={false}
                    {...(it.radio ? { selection: 'single' as const, checked: !!it.on } : {})}
                    {...(!it.radio && it.trail != null ? { trailing: it.trail } : {})}
                    tabIndex={-1}
                    data-key={it.key}
                    onClick={() => ctrl.run(i)}
                    onFocus={() => ctrl.hover(i)}
                  />
                </Fragment>
              );
            })}
          </div>
        </GlideHost>
      </ScrollFade>
      <KeyFoot className={dd.hintKeys}>
        <Hint keys={['↑', '↓']}>{hints.move}</Hint>
        <Hint keys={['↵']}>{hints.run}</Hint>
        <Hint keys={['esc']}>{hints.close}</Hint>
      </KeyFoot>
    </Panel>
  );
}
