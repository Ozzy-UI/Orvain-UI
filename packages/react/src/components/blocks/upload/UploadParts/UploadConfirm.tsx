import { useEffect, useRef } from 'react';
import { UploadBtn } from './UploadBtn';
import styles from '@orvain/styles/components/blocks/upload/UploadParts/UploadParts.module.css';

export interface UploadConfirmProps {
  question: string;
  detail?: string;
  okLabel: string;
  cancelLabel: string;
  onOk: () => void;
  onCancel: () => void;
}

/** An inline "are you sure": focus goes to Cancel, Escape cancels. Internal to the upload blocks. */
export function UploadConfirm({ question, detail, okLabel, cancelLabel, onOk, onCancel }: UploadConfirmProps) {
  const cancel = useRef<HTMLButtonElement | null>(null);
  useEffect(() => {
    const id = setTimeout(() => cancel.current?.focus({ preventScroll: true }), 30);
    return () => clearTimeout(id);
  }, []);
  return (
    // the group only catches Escape for the buttons inside it
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <div
      className={styles.cfm}
      role="group"
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          onCancel();
        }
      }}
    >
      <div className={styles.cfmQ}>
        {question}
        {detail ? <> <span>{detail}</span></> : null}
      </div>
      <div className={styles.cfmBtns}>
        <UploadBtn ref={cancel} size="sm" tone="sec" onClick={onCancel}>
          {cancelLabel}
        </UploadBtn>
        <UploadBtn size="sm" tone="danger" onClick={onOk}>
          {okLabel}
        </UploadBtn>
      </div>
    </div>
  );
}
