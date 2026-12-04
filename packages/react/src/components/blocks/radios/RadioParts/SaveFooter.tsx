import type { ReactNode } from 'react';
import { enDataRadios } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { FlatButton } from '../../../FlatButton';
import { InkButton } from './InkButton';
import { useConfirm } from './useRadioGroup';
import { rs } from './styles';

/** Footer of a setting that compares against a saved baseline: a lead line, Cancel and an ink Save that wakes after a change. */
export interface SaveFooterProps {
  /** The lead line. */
  children?: ReactNode;
  dirty: boolean;
  onSave: () => void;
  onCancel: () => void;
  saveLabel?: string | undefined;
  cancelLabel?: string | undefined;
  savedLabel?: string | undefined;
}

export function SaveFooter({ children, dirty, onSave, onCancel, saveLabel, cancelLabel, savedLabel }: SaveFooterProps) {
  const t = useMessages(enDataRadios);
  const confirm = useConfirm();
  return (
    <div className={rs.ft}>
      <div className={rs.ftL}>{children}</div>
      <div className={rs.ftA}>
        <FlatButton variant="tertiary" intent="neutral" size="sm" pill leftIcon={false} rightIcon={false} onClick={onCancel}>
          {cancelLabel ?? t('data.radios.cancel')}
        </FlatButton>
        <InkButton label={saveLabel ?? t('data.radios.save')} doneLabel={savedLabel ?? t('data.radios.saved')} done={confirm.done} disabled={!dirty} onPress={() => { onSave(); confirm.run(); }} />
      </div>
    </div>
  );
}
