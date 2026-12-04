/* eslint-disable jsx-a11y/click-events-have-key-events, jsx-a11y/interactive-supports-focus --
   The options are not focusable on purpose: focus stays on the combobox (aria-activedescendant,
   WAI-ARIA APG), which owns the keyboard; the pointer clicks are the mouse path to the same pick. */
import { useEffect, useId, useRef, useState } from 'react';
import { clsx } from 'clsx';
import { CmActionsController, enDataCommandMenus } from '@orvain/utils';
import styles from '@orvain/styles/components/blocks/commandMenus/CommandMenus/CommandMenus.module.css';
import { useMessages } from '../../../../internal/useMessages';
import { Fold } from '../../../Fold';
import {
  CmEmpty,
  CmGl,
  CmLeadView,
  CmList,
  cmItem,
  CmPalette,
  useCmController,
} from '../CommandMenusParts';
import { CommandMenuItem } from '../../../CommandMenu/CommandMenuItem';
import { NarrowDash } from '../../../NarrowDash';
import { VisuallyHidden } from '../../../VisuallyHidden';

export interface SuggestedActionsProps {
  onRun?: ((key: string) => void) | undefined;
  globalShortcut: boolean;
  defaultOpen: boolean;
  className?: string | undefined;
}

export function SuggestedActions({
  onRun,
  globalShortcut,
  defaultOpen,
  className,
}: SuggestedActionsProps) {
  const t = useMessages(enDataCommandMenus);
  const lid = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [ctrl, s] = useCmController(() => new CmActionsController({ open: defaultOpen }), onRun);
  const [, bump] = useState(0);
  const rows = ctrl.rows();
  const q = s.q.trim();
  // the highlight is re-placed once the row has finished unfolding
  useEffect(() => {
    const id = setTimeout(() => bump((n) => n + 1), 280);
    return () => clearTimeout(id);
  }, [s.unfolded]);
  return (
    <CmPalette
      ctrl={ctrl}
      s={s}
      ref={rootRef}
      label={t('data.commandMenus.dialogCommand')}
      placeholder={t('data.commandMenus.searchOrJump')}
      className={className}
      height={640}
      listId={lid}
      activeSuffix={ctrl.activeSuffix()}
      globalShortcut={globalShortcut}
      defaultOpen={defaultOpen}
      hints={[
        { keys: ['↑', '↓'], label: t('data.commandMenus.navigate') },
        { keys: ['→'], label: t('data.commandMenus.actions') },
        { keys: ['↵'], label: t('data.commandMenus.run') },
      ]}
    >
      {rows.length ? (
        <CmList
          rows={rows}
          lid={lid}
          label={t('data.commandMenus.suggestions')}
          active={s.act}
          renderRow={(row, i) => {
            const open = s.unfolded === row.k;
            const acts = ctrl.actions(row);
            return (
              <div className={clsx(styles.rg, open && styles.rgOpen)}>
                <CommandMenuItem
                  {...cmItem(ctrl, lid, s, row, i, styles.two)}
                  lead={<CmLeadView lead={row} px={32} />}
                  title={row.t}
                  subtitle={row.m ? <NarrowDash text={row.m} spaced decorative /> : undefined}
                  query={q}
                  end={
                    <>
                      <VisuallyHidden>
                        {t('data.commandMenus.actionsHint', { n: acts.length })}
                      </VisuallyHidden>
                      <span
                        aria-hidden="true"
                        onClick={(e) => {
                          e.stopPropagation();
                          ctrl.setActive(i);
                          ctrl.toggle(row.k);
                        }}
                      >
                        <CmGl name="right" className={styles.rchev} />
                      </span>
                    </>
                  }
                />
                <Fold open={open} className={styles.racts}>
                  <div role="group" aria-label={t('data.commandMenus.actionsFor', { name: row.t })}>
                    {acts.map((a, j) => {
                      const on = i === s.act && s.sub === j;
                      return (
                        <span
                          key={a.k}
                          role="option"
                          id={`${lid}-${row.k}-a${j}`}
                          aria-selected={on}
                          className={clsx(styles.ab, on && styles.abAct)}
                          onPointerDown={(e) => e.preventDefault()}
                          onClick={(e) => {
                            e.stopPropagation();
                            ctrl.run(i, a.k);
                          }}
                        >
                          <CmGl name={a.glyph} />
                          {a.label}
                        </span>
                      );
                    })}
                  </div>
                </Fold>
              </div>
            );
          }}
        />
      ) : (
        <CmEmpty
          title={t('data.commandMenus.emptySugg', { q })}
          help={t('data.commandMenus.emptySuggHelp')}
        />
      )}
    </CmPalette>
  );
}
