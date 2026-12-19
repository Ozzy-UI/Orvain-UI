import { useState } from 'react';
import { clsx } from 'clsx';
import { enDataUpload, UPLOAD_MB, uploadFormatBytes, type UploadJob, type UploadRejected, type UploadSeed } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { ListTip } from '../../lists/ListParts/ListTip';
import { UploadBtn } from '../UploadParts/UploadBtn';
import { UploadConfirm } from '../UploadParts/UploadConfirm';
import { UploadReject } from '../UploadParts/UploadReject';
import { UploadRow } from '../UploadParts/UploadRow';
import { DROPZONE_ACCEPT } from '../UploadParts/constants';
import { UploadZone } from '../UploadParts/UploadZone';
import { useFileIntake } from '../UploadParts/useFileIntake';
import { useJobsVersion, useUploadEntries } from '../UploadParts/useUploadEntries';
import { LiveRegion } from '../../../LiveRegion';
import { useUploadSay } from '../UploadParts/useUploadSay';
import parts from '@orvain/styles/components/blocks/upload/UploadParts/UploadParts.module.css';
import { Divider } from '../../../Divider';
const SAVED_MS = 1600;

export interface DropzoneBlockProps {
  /** Files the card starts with: a done one, one still sending, one that will fail. */
  files?: readonly UploadSeed[];
  title?: string;
  description?: string;
  /** Limits stated as chips before anything is chosen. */
  limits?: readonly string[];
  /** Accepted extensions, no dot. */
  accept?: readonly string[];
  /** Largest single file, bytes (25 MB). */
  maxBytes?: number;
  /** The allowance shown in the quota line ("2 GB"). */
  quotaOf?: string;
  saveLabel?: string;
  /** Your transport: each file added is handed over; report progress through the job. Omit for a simulated upload. */
  upload?: (file: File, job: UploadJob) => void;
  /** Files were picked or dropped (after the limits check). */
  onFilesAdded?: (files: File[]) => void;
  onRemove?: (id: string) => void;
  onClear?: () => void;
  /** Save was pressed with every file in. */
  onSave?: (files: readonly UploadSeed[]) => void;
  className?: string;
}

/**
 * Attach files to a form: a dashed zone that states its limits before the
 * drop and lights on drag, one list of rows (each with its own progress,
 * pause, cancel and a failure that retries from where it stopped), and a
 * footer that keeps Save disabled until every file is in. Clear and delete ask
 * in place. Progress is announced politely.
 */
export function DropzoneBlock({
  files = [],
  title,
  description,
  limits,
  accept = DROPZONE_ACCEPT,
  maxBytes = 25 * UPLOAD_MB,
  quotaOf = '2 GB',
  saveLabel,
  upload,
  onFilesAdded,
  onRemove,
  onClear,
  onSave,
  className,
}: DropzoneBlockProps) {
  const t = useMessages(enDataUpload);
  const { say, text } = useUploadSay();
  const { entries, add, remove, clear } = useUploadEntries({ seeds: files, say, upload, onAdded: onFilesAdded });
  useJobsVersion(entries.map((e) => e.job));
  const [refused, setRefused] = useState<UploadRejected[] | null>(null);
  const [asking, setAsking] = useState(false);
  const [saved, setSaved] = useState(false);
  const intake = useFileIntake({
    rules: () => ({ accept, maxBytes }),
    onFiles: (f) => {
      setRefused(null);
      add(f);
      say(f.length === 1 ? t('data.upload.fileAdded') : t('data.upload.filesAdded', { count: f.length }));
    },
    onRefused: setRefused,
  });

  const snaps = entries.map((e) => e.job.getSnapshot()).filter((s) => s.state !== 'canceled');
  const bytes = snaps.reduce((a, s) => a + s.size, 0);
  const busy = snaps.filter((s) => s.state !== 'done').length;
  const count = (n: number) => (n === 1 ? t('data.upload.fileOne') : t('data.upload.fileMany', { count: n }));
  const limitChips = limits ?? [t('data.upload.limitTypes'), t('data.upload.limitSize', { max: uploadFormatBytes(maxBytes) })];

  const save = (
    <UploadBtn tone="ink" disabled={!snaps.length || busy > 0} onClick={() => { setSaved(true); say(t('data.upload.saved')); onSave?.(entries.map((e) => e.seed)); setTimeout(() => setSaved(false), SAVED_MS); }}>
      {saved ? t('data.upload.savedShort') : (saveLabel ?? t('data.upload.saveAttachments'))}
    </UploadBtn>
  );

  return (
    <div className={clsx(parts.root, className)}>
      <div className={parts.card}>
        <div className={parts.cpad}>
          <div className={parts.chd}>
            <div className={parts.chdText}>
              <h4 className={parts.h}>{title ?? t('data.upload.attachFiles')}</h4>
              <p className={parts.sub}>{description ?? t('data.upload.attachHelp')}</p>
            </div>
          </div>
          <UploadZone
            label={t('data.upload.dropHere')}
            link={t('data.upload.browse')}
            overLabel={intake.count > 1 ? t('data.upload.dropManyToUpload', { count: intake.count }) : t('data.upload.dropToUpload')}
            limits={limitChips}
            over={intake.over}
            accept={accept}
            multiple={true}
            onFiles={intake.take}
            handlers={intake.targetProps}
          />
          {refused ? <UploadReject refused={refused} onDismiss={() => setRefused(null)} /> : null}
          <div className={parts.rows} role="list" aria-label={title ?? t('data.upload.attachFiles')}>
            {entries.map((e) => (
              <div key={e.id} role="listitem">
                <UploadRow
                  job={e.job}
                  say={say}
                  onRemove={(id) => {
                    remove(id);
                    onRemove?.(id);
                  }}
                />
              </div>
            ))}
          </div>
        </div>
        <Divider className={parts.hr} decorative={false} />
        {asking ? (
          <div className={parts.foot}>
            <UploadConfirm
              question={t('data.upload.removeAllQ', { count: snaps.length })}
              detail={t('data.upload.removeAllDetail')}
              okLabel={t('data.upload.removeAll')}
              cancelLabel={t('data.upload.cancel')}
              onOk={() => { clear(); setAsking(false); say(t('data.upload.allRemoved')); onClear?.(); }}
              onCancel={() => setAsking(false)}
            />
          </div>
        ) : (
          <div className={parts.foot}>
            <span className={clsx(parts.meta)} aria-live="polite">
              <b>{count(snaps.length)}</b> · {t('data.upload.sizeOf', { size: uploadFormatBytes(bytes), of: quotaOf })}
            </span>
            <span className={parts.footSp} />
            <UploadBtn tone="ghost" disabled={!snaps.length} onClick={() => setAsking(true)}>
              {t('data.upload.clear')}
            </UploadBtn>
            {busy ? <ListTip label={busy === 1 ? t('data.upload.waitingOne') : t('data.upload.waitingMany', { count: busy })}>{save}</ListTip> : save}
          </div>
        )}
      </div>
      <LiveRegion message={text} aria-atomic="true" />
    </div>
  );
}
