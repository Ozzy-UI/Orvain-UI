import { useId, useRef } from 'react';
import { clsx } from 'clsx';
import { CmAskController, enDataCommandMenus, type CmSayPart } from '@orvain/utils';
import styles from '@orvain/styles/components/blocks/commandMenus/CommandMenus/CommandMenus.module.css';
import { Tag } from '../../../Tag';
import { KbdKey } from '../../../KbdKey';
import { useMessages } from '../../../../internal/useMessages';
import {
  CmGl,
  CM_LEAD_PX,
  CmLeadView,
  cmLeadPx,
  CmList,
  cmItem,
  CmPalette,
  useCmController,
} from '../CommandMenusParts';
import { CommandMenuGroup } from '../../../CommandMenu/CommandMenuGroup';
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
    <Tag
      variant="soft"
      size="sm"
      {...(part.lead ? { avatar: <CmLeadView lead={part.lead} px={CM_LEAD_PX.chip} /> } : {})}
      {...(part.glyph ? { leading: <CmGl name={part.glyph} /> } : {})}
    >
      {part.tok}
    </Tag>
  );
}

/** The "↵ Run / Open" hint at the end of a row: the keycap and its word. */
function Ret({ label }: { label: string }) {
  return (
    <span className={styles.ret} aria-hidden="true">
      <KbdKey size="xs" quiet label="↵" />
      {label}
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
          <CommandMenuGroup labelId={`${lid}-tries`} label={t('data.commandMenus.tryTyping')}>
            <div className={styles.strip}>
              {tries.map(([a, b]) => (
                <Tag key={a + b} variant="soft" size="sm" action className={styles.tryChip} onClick={() => ctrl.tryType(a + b)}>
                  <i>{a.trim()}</i>&nbsp;{b}
                </Tag>
              ))}
            </div>
          </CommandMenuGroup>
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
              <CommandMenuItem
                {...cmItem(ctrl, lid, s, row, i, clsx(styles.two, styles.hitrow))}
                lead={<CmLeadView lead={row} px={CM_LEAD_PX.two} />}
                title={
                  <span className={styles.say}>
                    {(row.say ?? []).map((part, pi) =>
                      'b' in part ? <b key={pi}>{part.b}</b> : <Token key={pi} part={part} />,
                    )}
                  </span>
                }
                end={<Ret label={t('data.commandMenus.run')} />}
              />
            );
          if (row.top)
            return (
              <CommandMenuItem
                {...cmItem(ctrl, lid, s, row, i, clsx(styles.two, styles.hitrow))}
                lead={<CmLeadView lead={row} px={CM_LEAD_PX.two} />}
                title={row.t}
                subtitle={row.m ? <NarrowDash text={row.m} spaced decorative /> : undefined}
                query={q}
                end={<Ret label={t('data.commandMenus.open')} />}
              />
            );
          return (
            <CommandMenuItem
              {...cmItem(ctrl, lid, s, row, i, styles.two)}
              lead={<CmLeadView lead={row} px={cmLeadPx(row.m)} />}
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
