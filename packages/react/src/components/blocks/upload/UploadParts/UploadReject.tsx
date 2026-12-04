import { enDataUpload, type UploadRejected } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { uploadIcons } from './icons';
import { UploadIconBtn } from './UploadIconBtn';
import { useRefusalText } from './useRefusalText';
import { IconBase } from '../../../Icon/IconBase';
import styles from '@orvain/styles/components/blocks/upload/UploadParts/UploadParts.module.css';

/** A quiet callout naming each refused file and why. Internal to the upload blocks. */
export interface UploadRejectProps {
  refused: UploadRejected[];
  onDismiss: () => void;
}

export function UploadReject({ refused, onDismiss }: UploadRejectProps) {
  const t = useMessages(enDataUpload);
  const why = useRefusalText();
  const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
  return (
    <div className={styles.rej} role="alert">
      <span className={styles.rejIcon}>{<IconBase icon={uploadIcons.warn} size={16} />}</span>
      <div className={styles.rejText}>
        {refused.length === 1 && refused[0] ? (
          <>
            <b>{refused[0].name}</b> {t('data.upload.wasntAdded')} {why(refused[0])}.
          </>
        ) : (
          <>
            {t('data.upload.manyNotAdded', { count: refused.length })}{' '}
            {refused.map((r, i) => (
              <span key={r.name + i}>
                {i ? ', ' : ''}
                <b>{r.name}</b> ({lower(why(r))})
              </span>
            ))}
            .
          </>
        )}
      </div>
      <UploadIconBtn size="xs" icon={uploadIcons.close} label={t('data.upload.dismiss')} onClick={onDismiss} />
    </div>
  );
}
