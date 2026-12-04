import { useContext, type CSSProperties } from 'react';
import { CM_APPS, type CmLead, type CmTone } from '@orvain/utils';
import styles from '@orvain/styles/components/blocks/commandMenus/CommandMenus/CommandMenus.module.css';
import { Avatar } from '../../../Avatar';
import { FileTypeIcon } from '../../../FileTypeIcon';
import { IconTile, type IconTileIntent } from '../../../IconTile';
import { CmGl } from './CmGl';
import { CmFacesContext, cmFace } from './faces';

/** A flat square's tone as an IconTile intent. */
const TONE: Record<CmTone, IconTileIntent> = {
  ink: 'black',
  blue: 'brand',
  green: 'green',
  orange: 'orange',
  quiet: 'neutral',
};

export interface CmLeadViewProps {
  lead: CmLead;
  px?: 16 | 20 | 28 | 32 | 40 | 48 | 64;
  /** A class for the flat square (it alone takes one). */
  className?: string | undefined;
}

/** What a row leads with, at `px`: an app tile, a face, a file icon or a flat icon square (32). */
export function CmLeadView({ lead, px = 32, className }: CmLeadViewProps) {
  const faces = useContext(CmFacesContext);
  if (lead.tile) {
    const a = CM_APPS[lead.tile];
    const style = {
      ...(a.from ? { '--icon-tile-app-bg': `linear-gradient(160deg, ${a.from}, ${a.to} 70%)` } : null),
      ...(a.fg ? { '--icon-tile-app-fg': a.fg } : null),
    } as CSSProperties;
    return (
      <IconTile
        appearance="app"
        {...(a.white ? { intent: 'light' as const } : {})}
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
        {...cmFace(lead.face, faces[lead.face])}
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
        appearance="flat"
        intent={TONE[lead.tone ?? 'ink']}
        size={32}
        iconSize={16}
        className={className}
      >
        <CmGl name={lead.sq} className={styles.ic} />
      </IconTile>
    );
  return null;
}
