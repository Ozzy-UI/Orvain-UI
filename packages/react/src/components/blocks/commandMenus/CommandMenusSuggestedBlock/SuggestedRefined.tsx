import { useId, useRef } from 'react';
import { CmSuggestedController, enDataCommandMenus } from '@orvain/utils';
import styles from '@orvain/styles/components/blocks/commandMenus/CommandMenus/CommandMenus.module.css';
import { useMessages } from '../../../../internal/useMessages';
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

export interface SuggestedRefinedProps {
  onRun?: ((key: string) => void) | undefined;
  globalShortcut: boolean;
  defaultOpen: boolean;
  className?: string | undefined;
}

export function SuggestedRefined({
  onRun,
  globalShortcut,
  defaultOpen,
  className,
}: SuggestedRefinedProps) {
  const t = useMessages(enDataCommandMenus);
  const lid = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [ctrl, s] = useCmController(() => new CmSuggestedController({ open: defaultOpen }), onRun);
  const rows = ctrl.rows();
  const q = s.q.trim();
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
      activeSuffix={rows[s.act]?.k}
      globalShortcut={globalShortcut}
      defaultOpen={defaultOpen}
      hints={[
        { keys: ['↑', '↓'], label: t('data.commandMenus.navigate') },
        { keys: ['↵'], label: t('data.commandMenus.open') },
      ]}
    >
      {rows.length ? (
        <CmList
          rows={rows}
          lid={lid}
          label={t('data.commandMenus.suggestions')}
          active={s.act}
          renderRow={(row, i) => (
            <CommandMenuItem
              {...cmItem(ctrl, lid, s, row, i, styles.two)}
              lead={<CmLeadView lead={row} px={cmLeadPx(row.m)} />}
              title={row.t}
              subtitle={row.m ? <NarrowDash text={row.m} spaced decorative /> : undefined}
              query={q}
              end={<CmGl name="right" className={styles.go} />}
            />
          )}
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
