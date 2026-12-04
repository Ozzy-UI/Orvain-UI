import { useMessages } from '../../../../internal/useMessages';
import { enDataUpload } from '@orvain/utils';
import styles from '@orvain/styles/components/blocks/upload/UploadFieldBlock/UploadFieldBlock.module.css';
import { VisuallyHidden } from '../../../VisuallyHidden';

export interface FieldHeadProps {
  /** Prefix of the ids the zone points back to (`-fl` label, `-fh` hint). */
  id: string;
  label: string;
  hint?: string | undefined;
  required?: boolean | undefined;
}

/** Label with an optional required star, and one hint line. Internal to the upload field blocks. */
export function FieldHead({ id, label, hint, required = true }: FieldHeadProps) {
  const t = useMessages(enDataUpload);
  return (
    <div className={styles.flab}>
      <span className={styles.fl} id={`${id}-fl`}>
        {label}
        {required ? (
          <>
            <span className={styles.req} aria-hidden="true"> *</span>
            <VisuallyHidden>{t('data.upload.required')}</VisuallyHidden>
          </>
        ) : null}
      </span>
      {hint ? (
        <span className={styles.fh} id={`${id}-fh`}>
          {hint}
        </span>
      ) : null}
    </div>
  );
}
