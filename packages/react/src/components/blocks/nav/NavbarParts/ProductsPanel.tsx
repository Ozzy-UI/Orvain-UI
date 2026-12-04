import { useNavbarEnv } from './context';
import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';
import type { NavbarPreviewKey } from '@orvain/utils';
import { clsx } from 'clsx';
import { FlatButton } from '../../../FlatButton';
import { MegaMenuLinkColumn } from '../../../MegaMenuPanel';
import { useState } from 'react';
import { GlideBox } from './GlideBox';
import { Ic } from './Ic';
import { PreviewStage } from './PreviewStage';
import { Row2 } from './Row2';

export function ProductsPanel() {
  const { content } = useNavbarEnv();
  const p = content.panels.products;
  const [kind, setKind] = useState<NavbarPreviewKey>('blocks');
  const pv = p.previews[kind];
  return (
    <div className={styles.pp}>
      <GlideBox className={clsx(styles.pcols, styles.hlh)}>
        {p.columns.map((col) => (
          <MegaMenuLinkColumn
            key={col.label}
            size="sm"
            title={col.label}
            links={col.rows.map((r) => ({ label: r.title }))}
            renderLink={(_, i) => <Row2 row={col.rows[i]!} onPreview={setKind} />}
          />
        ))}
      </GlideBox>
      <div className={styles.prev}>
        <PreviewStage kind={kind} />
        <div className={styles.pvCap}>
          <span>{pv.caption}</span>
          <span className={styles.lnkText}><FlatButton pill variant="quiet" size="2xs" bare inherit iconMotion="nudge" leftIcon={false} data-pl data-go={pv.action} swapRightIcon={<Ic n="arrowR" size={14} />}>{p.open}</FlatButton></span>
        </div>
      </div>
    </div>
  );
}
