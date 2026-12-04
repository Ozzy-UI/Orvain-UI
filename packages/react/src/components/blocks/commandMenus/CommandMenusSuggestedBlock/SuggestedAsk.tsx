import { useId, useRef } from 'react';
import { clsx } from 'clsx';
import { CmAskController, enDataCommandMenus, type CmSayPart } from '@orvain/utils';
import styles from '@orvain/styles/components/blocks/commandMenus/CommandMenus/CommandMenus.module.css';
import { Tag } from '../../../Tag';
import { useMessages } from '../../../../internal/useMessages';
import {
  CmGl,
  CmLeadView,
  CmList,
  cmItem,
  CmPalette,
  CmText,
  cmOption,
  useCmController,
} from '../CommandMenusParts';
import { CommandMenuItem } from '../../../CommandMenu/CommandMenuItem';
import { NarrowDash } from '../../../NarrowDash';

export interface SuggestedAskProps {
  onRun?: ((key: string) => void) | undefined;
  globalShortcut: boolean;
  defaultOpen: boolean;
  className?: string | undefined;
}

function Token({ part }: { part: Extract<CmSayPart, { tok: string }> }) {
  return (
    <span className={clsx(styles.tk, !part.lead && !part.glyph && styles.tkNp)}>
      {part.lead ? <CmLeadView lead={part.lead} px={part.lead.file ? 20 : 20} /> : null}
      {part.glyph ? <CmGl name={part.glyph} /> : null}
      <span>{part.tok}</span>
    </span>
  );
}

export function SuggestedAsk({ onRun, globalShortcut, defaultOpen, className }: SuggestedAskProps) {
  const t = useMessages(enDataCommandMenus);
  const lid = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [ctrl, s] = useCmController(() => new CmAskController({ open: defaultOpen }), onRun);
  const rows = ctrl.rows();
  const q = s.q.trim();
  const tries = ctrl.tries();
  return (
    <CmPalette
      ctrl={ctrl}
      s={s}
      ref={rootRef}
      label={t('data.commandMenus.dialogCommand')}
      placeholder={t('data.commandMenus.phAsk')}
      className={className}
      height={640}
      listId={lid}
      activeSuffix={rows[s.act]?.k}
      globalShortcut={globalShortcut}
      defaultOpen={defaultOpen}
      hints={[
        { keys: ['↑', '↓'], label: t('data.commandMenus.navigate') },
        { keys: ['↵'], label: t('data.commandMenus.run') },
      ]}
      above={
        tries.length ? (
          <div className={styles.tries} role="group" aria-label={t('data.commandMenus.tryTyping')}>
            <p className={styles.ovl}>{t('data.commandMenus.tryTyping')}</p>
            {tries.map(([a, b]) => (
              <Tag key={a + b} variant="soft" size="sm" shape="rounded" action className={styles.tryChip} onClick={() => ctrl.tryType(a + b)}>
                <i>{a.trim()}</i>&nbsp;{b}
              </Tag>
            ))}
          </div>
        ) : null
      }
    >
      <CmList
        rows={rows}
        lid={lid}
        label={t('data.commandMenus.suggestions')}
        active={s.act}
        renderRow={(row, i) => {
          if (row.hit)
            return (
              <div {...cmOption(ctrl, lid, s, row, i, styles.mi, styles.hitrow)}>
                <CmLeadView lead={row} px={32} className={styles.lead} />
                <span className={styles.t}>
                  <span className={styles.say}>
                    {(row.say ?? []).map((part, pi) =>
                      'b' in part ? <b key={pi}>{part.b}</b> : <Token key={pi} part={part} />,
                    )}
                  </span>
                </span>
                <span className={styles.ret} aria-hidden="true">
                  <CmGl name="enter" />
                  {t('data.commandMenus.run')}
                </span>
              </div>
            );
          if (row.top)
            return (
              <div {...cmOption(ctrl, lid, s, row, i, styles.mi, styles.hitrow)}>
                <CmLeadView lead={row} px={40} />
                <CmText title={row.t} meta={row.m} query={q} />
                <span className={styles.ret} aria-hidden="true">
                  <CmGl name="enter" />
                  {t('data.commandMenus.open')}
                </span>
              </div>
            );
          return (
            <CommandMenuItem
              {...cmItem(ctrl, lid, s, row, i, styles.two)}
              lead={<CmLeadView lead={row} px={32} />}
              title={row.t}
              subtitle={row.m ? <NarrowDash text={row.m} spaced decorative /> : undefined}
              query={q}
              end={<CmGl name="right" className={styles.go} />}
            />
          );
        }}
      />
    </CmPalette>
  );
}
