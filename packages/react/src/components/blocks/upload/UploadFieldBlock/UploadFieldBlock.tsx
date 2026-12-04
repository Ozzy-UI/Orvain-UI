import { useId, useRef, useState } from 'react';
import { clsx } from 'clsx';
import { enDataUpload, UPLOAD_MB, uploadFormatBytes, type UploadJob, type UploadRejected, type UploadSeed } from '@orvain/utils';
import { Link } from '../../../Link';
import { useMessages } from '../../../../internal/useMessages';
import { AVATAR_ACCEPT } from '../UploadParts/constants';
import { UploadFileInput, type UploadFileInputHandle } from '../UploadParts/UploadFileInput';
import { UploadReject } from '../UploadParts/UploadReject';
import { LiveRegion } from '../../../LiveRegion';
import { UploadZone } from '../UploadParts/UploadZone';
import { uploadIcons } from '../UploadParts/icons';
import { useFileIntake, type UploadIntakeFile } from '../UploadParts/useFileIntake';
import { useJobsVersion, useUploadEntries, type UploadEntry } from '../UploadParts/useUploadEntries';
import { useUploadSay } from '../UploadParts/useUploadSay';
import { focusOnMount } from '../UploadParts/focusOnMount';
import { FieldHead } from './FieldHead';
import { PhotoPreview } from './PhotoPreview';
import parts from '@orvain/styles/components/blocks/upload/UploadParts/UploadParts.module.css';
import styles from '@orvain/styles/components/blocks/upload/UploadFieldBlock/UploadFieldBlock.module.css';

export interface UploadFieldBlockProps {
  /** Photos the field starts with (`url` is the picture; one can still be sending). */
  photos?: readonly UploadSeed[];
  label?: string;
  hint?: string;
  /** Marks the label with a required star. */
  required?: boolean;
  /** The line under the previews ("Photos stay private until you publish."). */
  note?: string;
  /** Accepted extensions, no dot. */
  accept?: readonly string[];
  /** Largest single photo, bytes (25 MB). */
  maxBytes?: number;
  /** Your transport: each file added is handed over; report progress through the job. Omit for a simulated upload. */
  upload?: (file: File, job: UploadJob) => void;
  onFilesAdded?: (files: File[]) => void;
  onRemove?: (id: string) => void;
  className?: string;
}

/**
 * Label, zone, previews, hint, in that order: a required label with one hint
 * line, a drop zone that states its limits, previews of the pictures you
 * picked (3:2) with a ring and percent while they send, replace and remove on
 * hover or focus, and a live count. Remove leaves an Undo in the hint line.
 */
export function UploadFieldBlock({ photos = [], label, hint, required = true, note, accept = AVATAR_ACCEPT, maxBytes = 25 * UPLOAD_MB, upload, onFilesAdded, onRemove, className }: UploadFieldBlockProps) {
  const t = useMessages(enDataUpload);
  const id = useId();
  const { say, text } = useUploadSay();
  const { entries, add, setEntries } = useUploadEntries({ seeds: photos, say, upload, onAdded: onFilesAdded });
  useJobsVersion(entries.map((e) => e.job));
  const [refused, setRefused] = useState<UploadRejected[] | null>(null);
  const [removed, setRemoved] = useState<{ entry: UploadEntry; index: number } | null>(null);
  const replacer = useRef<UploadFileInputHandle | null>(null);
  const replacing = useRef<string | null>(null);
  const noteText = note ?? t('data.upload.photosPrivate');

  const intake = useFileIntake({
    rules: () => ({ accept, maxBytes }),
    onFiles: (f) => {
      setRefused(null);
      add(f);
      say(f.length === 1 ? t('data.upload.photoAdded') : t('data.upload.photosAdded', { count: f.length }));
    },
    onRefused: setRefused,
  });
  const swap = useFileIntake({
    input: replacer,
    rules: () => ({ accept, maxBytes }),
    onFiles: (f: UploadIntakeFile[]) => {
      const target = replacing.current;
      replacing.current = null;
      const first = f[0];
      if (!target || !first) return;
      setRefused(null);
      const old = entries.find((e) => e.id === target);
      old?.job.cancel();
      const made = add([first]);
      setEntries((cur) => {
        const m = made[0];
        if (!m) return cur;
        const without = cur.filter((e) => e.id !== m.id && e.id !== target);
        const at = cur.findIndex((e) => e.id === target);
        without.splice(Math.max(0, at), 0, m);
        return without;
      });
      say(t('data.upload.replacedWith', { name: first.name }));
    },
    onRefused: setRefused,
  });

  const remove = (entry: UploadEntry) => {
    const index = entries.findIndex((e) => e.id === entry.id);
    setEntries((cur) => cur.filter((e) => e.id !== entry.id));
    setRemoved({ entry, index });
    say(t('data.upload.sayRemoved', { name: entry.seed.name }));
    onRemove?.(entry.id);
  };
  const undo = () => {
    if (!removed) return;
    const { entry, index } = removed;
    setEntries((cur) => {
      const next = [...cur];
      next.splice(Math.min(index, next.length), 0, entry);
      return next;
    });
    setRemoved(null);
  };
  const shortName = (n: string) => (n.length > 26 ? `${n.slice(0, 24)}…` : n);

  return (
    <div className={clsx(parts.root, className)}>
      <div className={parts.card}>
        <div className={parts.cpad}>
          <FieldHead id={id} label={label ?? t('data.upload.listingPhotos')} hint={hint ?? t('data.upload.photosHint')} required={required} />
          <UploadFileInput ref={replacer} accept={accept} multiple={false} onPick={swap.take} />
          <UploadZone
            label={t('data.upload.dropPhotosHere')}
            link={t('data.upload.browse')}
            overLabel={intake.count > 1 ? t('data.upload.dropManyPhotos', { count: intake.count }) : t('data.upload.dropToAdd')}
            limits={[t('data.upload.photoTypes'), t('data.upload.limitSize', { max: uploadFormatBytes(maxBytes) })]}
            icon={uploadIcons.image}
            over={intake.over}
            accept={accept}
            multiple={true}
            onFiles={intake.take}
            handlers={intake.targetProps}
            describedBy={`${id}-fh`}
          />
          {refused ? <UploadReject refused={refused} onDismiss={() => setRefused(null)} /> : null}
          <div className={styles.pgrid} role="list" aria-label={t('data.upload.attachedPhotos')}>
            {entries.map((e) => (
              <PhotoPreview
                key={e.id}
                entry={e}
                onReplace={() => {
                  replacing.current = e.id;
                  swap.open();
                }}
                onRemove={() => remove(e)}
              />
            ))}
          </div>
          <div className={styles.fhint}>
            <span className={clsx(parts.meta, styles.msg)}>
              {removed ? (
                <>
                  {t('data.upload.removedNote', { name: shortName(removed.entry.seed.name) })}{' '}
                  <Link ref={focusOnMount} onClick={undo}>
                    {t('data.upload.undo')}
                  </Link>
                </>
              ) : (
                noteText
              )}
            </span>
            <span className={clsx(parts.meta, styles.cnt)} aria-live="polite">
              {t('data.upload.attachedCount', { count: entries.length })}
            </span>
          </div>
        </div>
      </div>
      <LiveRegion message={text} aria-atomic="true" />
    </div>
  );
}
