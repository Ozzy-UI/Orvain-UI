import type { TaFileKind } from '@orvain/utils';
import styles from '@orvain/styles/components/blocks/textareas/TextAreaBlocks/TextAreaBlocks.module.css';
import { clsx } from 'clsx';
import { Gl } from './Gl';
import { Image } from '../../../Image';
import { FileTypeIcon } from '../../../FileTypeIcon';
import { SpinnerInline } from '../../../Spinner/SpinnerInline';

const ART: Record<string, string> = { pdf: 'pdf', doc: 'doc', link: 'link', fig: 'fig', voice: 'mp3', img: 'png', zip: 'zip', code: 'code', file: 'file' };
const SIZE = { lg: [38, 6], sm: [28, 8], xs: [20, 6] } as const;

export interface FileThumbProps {
  kind: TaFileKind;
  src?: string | undefined;
  size?: 'lg' | 'sm' | 'xs';
  className?: string | undefined;
  /** Still uploading: a small ring over the dimmed thumbnail. */
  busy?: boolean | undefined;
}

/** The thumbnail of a file, link or frame: a photo for images, the Tone file art otherwise. Corner = slot corner − inset. */
export function FileThumb({ kind, src, size = 'lg', className, busy = false }: FileThumbProps) {
  const [px, r] = SIZE[size];
  return (
    <span className={clsx(styles.thumb, styles[`thumb_${size}`], className)} data-kind={kind} aria-hidden="true">
      {kind === 'web' ? (
        <Gl n="globe" size={size === 'xs' ? 12 : 16} />
      ) : kind === 'img' && src ? (
        <Image src={src} alt="" draggable={false} loading="eager" />
      ) : (
        <FileTypeIcon type={ART[kind] ?? 'file'} size={px} radius={r} />
      )}
      {busy && <SpinnerInline type="ring" track size={14} className={styles.thumbSpin} aria-hidden="true" />}
    </span>
  );
}
