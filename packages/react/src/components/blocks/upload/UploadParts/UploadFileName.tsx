import { uploadSplitName } from '@orvain/utils';
import styles from '@orvain/styles/components/blocks/upload/UploadParts/UploadParts.module.css';

/** A file name: the stem truncates, the extension always shows. Internal. */
export interface UploadFileNameProps {
  name: string;
  className?: string;
}

export function UploadFileName({ name, className }: UploadFileNameProps) {
  const [stem, ext] = uploadSplitName(name);
  return (
    <span className={className ? `${styles.fn} ${className}` : styles.fn} title={name}>
      <span className={styles.fnStem}>{stem}</span>
      <span className={styles.fnExt}>{ext}</span>
    </span>
  );
}
