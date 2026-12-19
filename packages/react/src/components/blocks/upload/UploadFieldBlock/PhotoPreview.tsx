import { clsx } from 'clsx';
import { enDataUpload, uploadEta, uploadFormatBytes } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { ListTip } from '../../lists/ListParts/ListTip';
import { IconButton } from '../../../IconButton';
import { Image } from '../../../Image';
import { Text } from '../../../Text';
import { UploadFileName } from '../UploadParts/UploadFileName';
import { UploadRing } from '../UploadParts/UploadRing';
import { uploadIcons } from '../UploadParts/icons';
import { useEtaText } from '../UploadParts/useEtaText';
import { useUploadJob } from '../UploadParts/useUploadJob';
import type { UploadEntry } from '../UploadParts/useUploadEntries';
import parts from '@orvain/styles/components/blocks/upload/UploadParts/UploadParts.module.css';
import styles from '@orvain/styles/components/blocks/upload/UploadFieldBlock/UploadFieldBlock.module.css';

/** One picture in the upload field: ring and percent while it sends, replace and remove on hover or focus. Internal. */
export interface PhotoPreviewProps {
  entry: UploadEntry;
  onReplace: () => void;
  onRemove: () => void;
}

export function PhotoPreview({ entry, onReplace, onRemove }: PhotoPreviewProps) {
  const t = useMessages(enDataUpload);
  const eta = useEtaText();
  const s = useUploadJob(entry.job);
  let meta: string;
  if (s.state === 'done') meta = uploadFormatBytes(s.size);
  else if (s.state === 'failed') meta = `${t('data.upload.failed')} · ${s.reason}`;
  else meta = `${Math.round(s.pct)}% · ${eta(uploadEta(s.etaSeconds))}`;
  return (
    <div className={styles.pvi} role="listitem" aria-label={s.name}>
    <div className={styles.pv} data-state={s.state}>
      {entry.url ? <Image src={entry.url} alt="" loading="eager" fill /> : null}
      <span className={styles.pvRing} aria-hidden="true">
        <UploadRing size={40} strokeWidth={3} pct={s.pct} onDark />
        <b className={parts.num}>{Math.round(s.pct)}%</b>
      </span>
      <span className={styles.pva}>
        <ListTip label={t('data.upload.replace')}>
          <IconButton size={28} shape="round" look="frosted" icon={uploadIcons.refresh} aria-label={t('data.upload.replaceFile', { name: s.name })} onClick={onReplace} />
        </ListTip>
        <ListTip label={t('data.upload.remove')}>
          <IconButton size={28} shape="round" look="frosted" icon={uploadIcons.trash} aria-label={t('data.upload.removeFile', { name: s.name })} onClick={onRemove} />
        </ListTip>
      </span>
    </div>
    <span className={styles.pvText}>
      <Text as="span" size={14} weight="semiBold" tone="primary" leading="snug" className={styles.pvName}><UploadFileName name={s.name} /></Text>
      <Text as="span" size={12} weight="medium" tone="muted" numeric className={clsx(styles.pvMeta, parts.num)}>{meta}</Text>
    </span>
    </div>
  );
}
