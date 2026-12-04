import { useEffect, useRef, useState, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { enDataUpload, uploadEta, uploadFormatBytes, uploadFormatPair, uploadSplitName, type UploadJob, type UploadJobSnapshot } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { Badge } from '../../../Badge';
import { RollText } from '../../../RollText';
import { listRollClass } from '../../lists/ListParts/rollClass';
import { useThrottledNumber } from './useThrottledNumber';
import { useUploadJob } from './useUploadJob';
import { UploadFileIcon } from './UploadFileIcon';
import { UploadFileName } from './UploadFileName';
import { UploadLine } from './UploadLine';
import { UploadBtn } from './UploadBtn';
import { UploadIconBtn } from './UploadIconBtn';
import { UploadConfirm } from './UploadConfirm';
import { uploadIcons } from './icons';
import { useEtaText } from './useEtaText';
import styles from '@orvain/styles/components/blocks/upload/UploadParts/UploadParts.module.css';

export interface UploadRowProps {
  job: UploadJob;
  /** Icon tile size, px. */
  iconSize?: number;
  /** Offer Download on a finished file. */
  download?: boolean;
  /** What follows the size once it is done ("Maya Chen · 2 days ago"); the default is a green "Uploaded". */
  doneMeta?: ((snapshot: UploadJobSnapshot) => ReactNode) | undefined;
  /** Called after the row has left (cancelled, removed or deleted). */
  onRemove?: ((id: string) => void) | undefined;
  onDownload?: ((id: string) => void) | undefined;
  say?: ((message: string) => void) | undefined;
  className?: string;
}

/**
 * One file as a grey inner card: icon, name over a progress line, a rolling
 * percent, and the actions its state allows (pause, resume, retry, cancel,
 * download, delete). Deleting asks in place. A failure keeps the line where it
 * stopped, names the reason and offers Retry. Internal to the upload blocks.
 */
export function UploadRow({ job, iconSize = 40, download, doneMeta, onRemove, onDownload, say, className }: UploadRowProps) {
  const t = useMessages(enDataUpload);
  const eta = useEtaText();
  const s = useUploadJob(job);
  const shownPct = useThrottledNumber(Math.round(s.pct));
  const [asking, setAsking] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [line, setLine] = useState(s.state !== 'done');
  const rootRef = useRef<HTMLDivElement | null>(null);
  const keepFocus = useRef(false);

  useEffect(() => {
    if (s.state !== 'done') {
      setLine(true);
      return undefined;
    }
    const id = setTimeout(() => setLine(false), 480);
    return () => clearTimeout(id);
  }, [s.state]);

  useEffect(() => {
    if (!keepFocus.current) return;
    keepFocus.current = false;
    rootRef.current?.querySelector<HTMLElement>('[data-primary]')?.focus({ preventScroll: true });
  }, [s.state]);

  const reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const leave = () => {
    setLeaving(true);
    setTimeout(() => onRemove?.(job.id), reduced ? 0 : 200);
  };
  const act = (fn: () => void) => () => {
    keepFocus.current = true;
    fn();
  };
  const [stem, ext] = uploadSplitName(s.name);
  const shortName = (stem.length > 28 ? `${stem.slice(0, 26)}…` : stem) + ext;

  let meta: ReactNode;
  if (s.state === 'uploading') {
    const p = uploadFormatPair(s.sent, s.size);
    meta = `${t('data.upload.sentOf', { sent: p.sent, size: p.size })} · ${eta(uploadEta(s.etaSeconds))}`;
  } else if (s.state === 'queued') meta = t('data.upload.waitingSize', { size: uploadFormatBytes(s.size) });
  else if (s.state === 'paused') meta = t('data.upload.pausedSent', { sent: uploadFormatPair(s.sent, s.size).sent, size: uploadFormatPair(s.sent, s.size).size });
  else if (s.state === 'failed') meta = <Badge appearance="tint" size="xs" intent="error" pill className={styles.dtErr}>{t('data.upload.failed')}</Badge>;
  else
    meta = doneMeta ? (
      doneMeta(s)
    ) : (
      <>
        {uploadFormatBytes(s.size)} <span className={styles.sep} /> <Badge appearance="tint" size="xs" intent="success" pill className={styles.dtOk}>{t('data.upload.uploaded')}</Badge>
      </>
    );

  const name = s.name;
  let actions: ReactNode = null;
  if (s.state === 'uploading' || s.state === 'queued')
    actions = (
      <>
        <UploadIconBtn primary icon={uploadIcons.pause} label={t('data.upload.pauseFile', { name })} tip={t('data.upload.pause')} onClick={act(job.pause)} />
        <UploadIconBtn icon={uploadIcons.close} label={t('data.upload.cancelFile', { name })} tip={t('data.upload.cancel')} onClick={() => { job.cancel(); leave(); }} />
      </>
    );
  else if (s.state === 'paused')
    actions = (
      <>
        <UploadIconBtn primary icon={uploadIcons.play} label={t('data.upload.resumeFile', { name })} tip={t('data.upload.resume')} onClick={act(job.resume)} />
        <UploadIconBtn icon={uploadIcons.close} label={t('data.upload.cancelFile', { name })} tip={t('data.upload.cancel')} onClick={() => { job.cancel(); leave(); }} />
      </>
    );
  else if (s.state === 'failed')
    actions = (
      <>
        <UploadBtn data-primary="" size="sm" tone="sec" icon={uploadIcons.refresh} aria-label={t('data.upload.retryFile', { name })} onClick={act(job.retry)}>
          {t('data.upload.retry')}
        </UploadBtn>
        <UploadIconBtn icon={uploadIcons.close} label={t('data.upload.removeFile', { name })} tip={t('data.upload.remove')} onClick={() => { job.cancel(); say?.(t('data.upload.sayRemoved', { name })); leave(); }} />
      </>
    );
  else if (s.state === 'done')
    actions = (
      <>
        {download ? <UploadIconBtn icon={uploadIcons.download} label={t('data.upload.downloadFile', { name })} tip={t('data.upload.download')} onClick={() => { say?.(t('data.upload.sayDownloading', { name })); onDownload?.(job.id); }} /> : null}
        <UploadIconBtn danger icon={uploadIcons.trash} label={t('data.upload.deleteFile', { name })} tip={t('data.upload.delete')} onClick={() => setAsking(true)} />
      </>
    );

  return (
    <div ref={rootRef} className={clsx(styles.urow, leaving && styles.urowOut, className)} role="group" aria-label={name} data-state={s.state} style={{ '--ico': `${iconSize}px` } as React.CSSProperties}>
      {asking ? (
        <UploadConfirm
          question={t('data.upload.deleteQ', { name: shortName })}
          detail={t('data.upload.cantUndo')}
          okLabel={t('data.upload.delete')}
          cancelLabel={t('data.upload.cancel')}
          onOk={() => { say?.(t('data.upload.sayDeleted', { name })); job.cancel(); leave(); }}
          onCancel={() => setAsking(false)}
        />
      ) : (
        <>
          <UploadFileIcon name={name} size={iconSize} />
          <div className={styles.urowBody}>
            <UploadFileName name={name} />
            <div className={styles.urowMeta}>
              <span className={styles.urowMetaText}>{meta}</span>
            </div>
            {line ? <UploadLine pct={s.pct} state={s.state} label={t('data.upload.progressOf', { name })} live={s.state === 'uploading'} head={5} streak /> : null}
          </div>
          <div className={styles.urowActs}>
            {s.state !== 'done' && s.state !== 'failed' ? (
              <span className={clsx(styles.pct, styles.num)}>
                <RollText look="digits" className={listRollClass} value={`${shownPct}%`} />
              </span>
            ) : null}
            {actions}
          </div>
          {s.state === 'failed' ? <div className={styles.urowWhy}>{t('data.upload.failedAt', { reason: s.reason, percent: Math.round(s.pct) })}</div> : null}
        </>
      )}
    </div>
  );
}
