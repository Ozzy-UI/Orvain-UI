/* eslint-disable jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/no-noninteractive-tabindex -- a tile is a focusable group: Delete removes it (the × button does the same) */
import { clsx } from 'clsx';
import { enDataTextAreaBlocks, taExtText, taSizeText, type TaAttachment } from '@orvain/utils';
import { iconClose } from '@orvain/icons';
import { IconBase } from '../../../Icon/IconBase';
import { useMessages } from '../../../../internal/useMessages';
import { IconButton } from '../../../IconButton';
import styles from '@orvain/styles/components/blocks/textareas/TextAreaBlocks/TextAreaBlocks.module.css';
import { FileThumb } from './FileThumb';
import { VoiceTile } from './VoiceTile';
import type { KeyboardEvent } from 'react';

const meta = (f: TaAttachment, t: ReturnType<typeof useMessages>) =>
  f.kind === 'fig' ? t('data.textAreaBlocks.figmaFrame') : f.kind === 'link' ? `${t('data.textAreaBlocks.link')} · orvain.dev` : `${taSizeText(f.size)} · ${taExtText(f)}`;

const del = (e: KeyboardEvent, remove: () => void) => {
  if ((e.key === 'Delete' || e.key === 'Backspace') && e.target === e.currentTarget) {
    e.preventDefault();
    remove();
  }
};

export interface AttachTilesProps {
  items: readonly TaAttachment[];
  onRemove: (id: string) => void;
  /** The remove buttons are off (a disabled or read-only block). */
  disabled?: boolean | undefined;
  className?: string | undefined;
}

/**
 * The attachment tile family: image, file, link, Figma frame and voice note. 54px tall,
 * equal inset on every side, the thumbnail a corner smaller than the tile, the name and
 * its meta centred, the remove × inside the tile (hover or focus, always on touch).
 */
export function AttachTiles({ items, onRemove, disabled, className }: AttachTilesProps) {
  const t = useMessages(enDataTextAreaBlocks);
  if (!items.length) return null;
  return (
    <fieldset className={clsx(styles.atts, styles.fs, className)} disabled={disabled}>
      {items.map((f) =>
        f.kind === 'voice' ? (
          <VoiceTile key={f.id} item={f} onRemove={() => { if (!disabled) onRemove(f.id); }} />
        ) : (
          <div
            key={f.id}
            className={clsx(styles.tile, !f.done && styles.tileUp)}
            role="group"
            tabIndex={0}
            data-id={f.id}
            aria-label={t(f.done ? 'data.textAreaBlocks.fileRemoveHint' : 'data.textAreaBlocks.fileUploadingHint', { name: f.name })}
            onKeyDown={(e) => { if (!disabled) del(e, () => onRemove(f.id)); }}
          >
            <FileThumb kind={f.kind} src={f.src} size="lg" busy={!f.done} />
            <span className={styles.tileText}>
              <b>{f.name}</b>
              <small>{f.done ? meta(f, t) : t('data.textAreaBlocks.uploading', { pct: Math.round(f.progress * 100) })}</small>
            </span>
            <IconButton size={20} look="primary" shape="round" className={styles.tileX} aria-label={t('data.textAreaBlocks.removeName', { name: f.name })} onClick={() => onRemove(f.id)}>
              <IconBase icon={iconClose} size={12} strokeWidth={2.2} />
            </IconButton>
          </div>
        ),
      )}
    </fieldset>
  );
}
