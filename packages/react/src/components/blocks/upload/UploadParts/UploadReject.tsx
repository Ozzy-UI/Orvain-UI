import { enDataUpload, type UploadRejected } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { useRefusalText } from './useRefusalText';
import { Alert } from '../../../Alert';
import styles from '@orvain/styles/components/blocks/upload/UploadParts/UploadParts.module.css';

/** The DS Alert (tint look, error intent) naming each refused file and why. Internal to the upload blocks. */
export interface UploadRejectProps {
  refused: UploadRejected[];
  onDismiss: () => void;
}

export function UploadReject({ refused, onDismiss }: UploadRejectProps) {
  const t = useMessages(enDataUpload);
  const why = useRefusalText();
  const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
  return (
    <Alert look="wash" intent="error" role="alert" className={styles.rej} onDismiss={onDismiss}>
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
    </Alert>
  );
}
