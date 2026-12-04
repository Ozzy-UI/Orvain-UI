import { useNavbarEnv } from './context';
import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';
import { clsx } from 'clsx';
import { MegaMenuLinkColumn } from '../../../MegaMenuPanel';
import { GlideBox } from './GlideBox';
import { Row2 } from './Row2';
import { Badge } from '../../../Badge';
import { MediaTile } from '../../../MediaTile';
import { Stack } from '../../../Stack';

export function ResourcesPanel() {
  const { content, src } = useNavbarEnv();
  const r = content.panels.resources;
  return (
    <GlideBox className={clsx(styles.rp, styles.hlh)}>
      <Stack gap={10}>
        <Badge appearance="soft" intent="success" size="xs" pill statusDot className={styles.rel} label={r.release} />
        <div className={styles.arts}>
          {r.articles.map((a) => (
            <MediaTile
              key={a.title}
              as="button"
              surface="card"
              sharedHighlight
              wrap
              ratio="200 / 96"
              className={styles.art}
              {...(src(a.image) ? { src: src(a.image)! } : { framed: true, media: <span /> })}
              label={a.title}
              meta={a.meta}
              data-pl
              data-gi
              data-go={a.title}
            />
          ))}
        </div>
      </Stack>
      <MegaMenuLinkColumn size="sm" title={r.label} links={r.links.map((x) => ({ label: x.title }))} renderLink={(_, i) => <Row2 row={r.links[i]!} />} />
    </GlideBox>
  );
}
