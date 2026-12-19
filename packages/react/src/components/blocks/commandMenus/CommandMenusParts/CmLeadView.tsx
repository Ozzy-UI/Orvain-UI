import { type CSSProperties } from 'react';
import { CM_APPS, type CmLead, type CmTone } from '@orvain/utils';
import styles from '@orvain/styles/components/blocks/commandMenus/CommandMenus/CommandMenus.module.css';
import { Avatar } from '../../../Avatar';
import { FileTypeIcon } from '../../../FileTypeIcon';
import { IconTile, type IconTileIntent } from '../../../IconTile';
import { CmGl } from './CmGl';
import { cmFace } from './faces';

/** A square's tone as an IconTile intent; `quiet` is the soft neutral plate, the rest are tone squares. */
const TONE: Record<Exclude<CmTone, 'quiet'>, IconTileIntent> = {
  ink: 'neutral',
  blue: 'brand',
  green: 'success',
  orange: 'warning',
};

/** The one lead size per row size: 32 for a two-line row (title + subtitle), 28 for a one-line row;
 *  `chip` is the inline token lead, `hero` the resume card, `cell` the launcher tile. */
export const CM_LEAD_PX = { row: 28, two: 32, chip: 20, hero: 40, cell: 48 } as const;

/** The lead size of a row: 32 with a subtitle, 28 without. */
export const cmLeadPx = (twoLine: boolean | string | undefined | null): 28 | 32 =>
  twoLine ? CM_LEAD_PX.two : CM_LEAD_PX.row;

export interface CmLeadViewProps {
  lead: CmLead;
  px?: 16 | 20 | 28 | 32 | 40 | 48 | 64;
  /** A class for the flat square (it alone takes one). */
  className?: string | undefined;
}

/** What a row leads with, at `px`: an app tile, a face, a file icon or a flat icon square (32). */
export function CmLeadView({ lead, px = 32, className }: CmLeadViewProps) {
  if (lead.tile) {
    const a = CM_APPS[lead.tile];
    const style = {
      ...(a.from ? { '--icon-tile-tone-bg': a.from } : null),
      ...(a.fg ? { '--icon-tile-tone-fg': a.fg } : null),
    } as CSSProperties;
    return (
      <IconTile
        appearance={a.white ? 'outline' : 'tone'}
        size={px === 64 ? 48 : px}
        className={styles.appTile}
        style={style}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d={a.path} />
        </svg>
      </IconTile>
    );
  }
  if (lead.face)
    return (
      <Avatar
        {...cmFace(lead.face)}
        size={px === 16 ? 20 : px /* no 16px face: faces never lead a 16px chip */}
        {...(lead.pres ? { presence: lead.pres === 'away' ? ('away' as const) : ('online' as const) } : {})}
      />
    );
  if (lead.file)
    return (
      <span className={styles.fiw} aria-hidden="true">
        <FileTypeIcon type={lead.file} size={px} />
      </span>
    );
  if (lead.sq)
    return (
      <IconTile
        appearance={lead.tone === 'quiet' ? 'soft' : 'tone'}
        intent={lead.tone === 'quiet' ? 'neutral' : TONE[lead.tone ?? 'ink']}
        size={px === 28 ? 28 : 32}
        iconSize={16}
        className={className}
      >
        <CmGl name={lead.sq} className={styles.ic} />
      </IconTile>
    );
  return null;
}
