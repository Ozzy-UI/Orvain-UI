import { useEffect, useId, useState } from 'react';
import { clsx } from 'clsx';
import { enDataFormBlocks, type TaAttachments } from '@orvain/utils';
import { iconAlert, iconAttachment } from '@orvain/icons';
import { FileInputTrigger } from '../../../FileInputTrigger';
import { FlatButton } from '../../../FlatButton';
import { TextArea } from '../../../TextArea/TextArea';
import { IconBase } from '../../../Icon/IconBase';
import { useMessages } from '../../../../internal/useMessages';
import { AttachTiles } from '../../textareas/TextAreaParts/AttachTiles';
import { Counter } from '../../textareas/TextAreaParts/Counter';
import { useDrop } from '../../textareas/TextAreaParts/hooks';
import styles from '@orvain/styles/components/blocks/forms/FormBlocks/FormBlocks.module.css';
import { Stack } from '../../../Stack';

export interface MessageFieldProps {
  label: string;
  optional?: boolean;
  /** Shows the red required mark (and no "Optional"). */
  required?: boolean;
  placeholder?: string;
  value: string;
  max: number;
  error?: string;
  onValueChange: (value: string) => void;
  onBlur: () => void;
  attachments: TaAttachments;
  attachLabel?: string;
  attachHint?: string;
  id?: string;
}

/**
 * The message box: a `TextArea` (r16) that grows from four to ten lines, attachments as the approved
 * tiles in its footer, the count shown from 80% ("n left", amber, then "n over"). Errors use the
 * field's own footer line.
 */
export function MessageField({ label, optional = true, required = false, placeholder, value, max, error, onValueChange, onBlur, attachments, attachLabel, attachHint, id }: MessageFieldProps) {
  const t = useMessages(enDataFormBlocks);
  const auto = useId();
  const fid = id ?? auto;
  const { props: dropProps, dropping } = useDrop(attachments);
  // the controller lives in the block, so the field follows its snapshot
  const [live, setLive] = useState(() => attachments.getSnapshot().items);
  useEffect(() => attachments.subscribe(() => setLive(attachments.getSnapshot().items)), [attachments]);
  const take = (files: File[]) => files.forEach((f) => void attachments.addReal(f));
  return (
    <Stack gap={6}>
      <label className={styles.labelRow} htmlFor={`${fid}-i`}>
        <span>{label}</span>
        {required ? (
          <span className={styles.req} aria-hidden="true">
            *
          </span>
        ) : optional ? (
          <span className={styles.opt}>{t('data.formBlocks.optional')}</span>
        ) : null}
      </label>
      <div className={clsx(styles.msg, dropping && styles.boxOver)} {...dropProps}>
        <TextArea
          id={`${fid}-i`}
          name="message"
          minRows={4}
          maxRows={10}
          state={error ? 'error' : 'default'}
          value={value}
          placeholder={placeholder}
          aria-required={required || undefined}
          aria-describedby={`${fid}-f ${fid}-ah`}
          onValueChange={onValueChange}
          onBlur={onBlur}
          footer={
            <>
              {live.length ? <AttachTiles items={live} onRemove={(i) => attachments.remove(i)} className={styles.boxTiles} /> : null}
              <div className={styles.boxFoot}>
                <FileInputTrigger multiple onFiles={take}>
                  {({ open }) => (
                    <FlatButton variant="tertiary" intent="neutral" size="3xs" pill className={styles.attachBtn} swapLeftIcon={<IconBase icon={iconAttachment} size={16} />} rightIcon={false} onClick={open} aria-describedby={`${fid}-ah`}>
                      <span>{attachLabel ?? t('data.formBlocks.attach')}</span>
                    </FlatButton>
                  )}
                </FileInputTrigger>
                <span className={styles.attachHint} id={`${fid}-ah`}>
                  {attachHint ?? t('data.formBlocks.attachHint')}
                </span>
                <Counter length={value.length} max={max} className={styles.counter} />
              </div>
            </>
          }
        />
      </div>
      <div className={clsx(styles.foot, error && styles.footErr)} id={`${fid}-f`}>
        {error ? (
          <>
            <IconBase icon={iconAlert} size={14} />
            <span>{error}</span>
          </>
        ) : null}
      </div>
    </Stack>
  );
}
