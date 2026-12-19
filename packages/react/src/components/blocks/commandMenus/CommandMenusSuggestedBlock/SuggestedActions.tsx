import { useEffect, useId, useRef, useState } from 'react';
import { clsx } from 'clsx';
import { CmActionsController, enDataCommandMenus } from '@orvain/utils';
import styles from '@orvain/styles/components/blocks/commandMenus/CommandMenus/CommandMenus.module.css';
import { useMessages } from '../../../../internal/useMessages';
import { iconChevronRight } from '@orvain/icons';
import { Fold } from '../../../Fold';
import { IconButtonFace } from '../../../IconButton/IconButtonFace';
import { Tag } from '../../../Tag';
import {
  CmEmpty,
  CmGl,
  CmLeadView,
  cmLeadPx,
  CmList,
  cmItem,
  CmPalette,
  useCmController,
} from '../CommandMenusParts';
import { CommandMenuItem } from '../../../CommandMenu/CommandMenuItem';
import { NarrowDash } from '../../../NarrowDash';
import { VisuallyHidden } from '../../../VisuallyHidden';
const DWELL_280_MS = 280;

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
  const [tick, bump] = useState(0);
  const rows = ctrl.rows();
  const q = s.q.trim();
  // the highlight is re-placed once the row has finished unfolding
  useEffect(() => {
    const id = setTimeout(() => bump((n) => n + 1), DWELL_280_MS);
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
          refresh={tick}
          renderRow={(row, i) => {
            const open = s.unfolded === row.k;
            const acts = ctrl.actions(row);
            return (
              <div className={clsx(styles.rg, open && styles.rgOpen)}>
                <CommandMenuItem
                  {...cmItem(ctrl, lid, s, row, i, styles.two, () => {
                    ctrl.setActive(i);
                    ctrl.toggle(row.k);
                  })}
                  lead={<CmLeadView lead={row} px={cmLeadPx(row.m)} />}
                  title={row.t}
                  subtitle={row.m ? <NarrowDash text={row.m} spaced decorative /> : undefined}
                  query={q}
                  end={
                    <>
                      <VisuallyHidden>
                        {t('data.commandMenus.actionsHint', { n: acts.length })}
                      </VisuallyHidden>
                      <IconButtonFace
                        data-own=""
                        size={24}
                        icon={iconChevronRight}
                        className={styles.rchev}
                      />
                    </>
                  }
                />
                <Fold open={open} className={styles.racts}>
                  <div role="group" aria-label={t('data.commandMenus.actionsFor', { name: row.t })}>
                    {acts.map((a, j) => {
                      const on = i === s.act && s.sub === j;
                      return (
                        <Tag
                          key={a.k}
                          variant="soft"
                          size="30"
                          action
                          tone={on ? 'ink' : 'neutral'}
                          state={on ? 'hover' : 'default'}
                          role="option"
                          id={`${lid}-${row.k}-a${j}`}
                          aria-selected={on}
                          tabIndex={-1}
                          leading={<CmGl name={a.glyph} />}
                          onPointerDown={(e) => e.preventDefault()}
                          onClick={(e) => {
                            e.stopPropagation();
                            ctrl.run(i, a.k);
                          }}
                        >
                          {a.label}
                        </Tag>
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
