import { useMemo } from 'react';
import { enDataTextAreaBlocks, taFakeAmps, type TaAttachment } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { VoiceNote } from '../../../VoiceNote';
import styles from '@orvain/styles/components/blocks/textareas/TextAreaBlocks/TextAreaBlocks.module.css';

export interface VoiceTileProps {
  item: TaAttachment;
  onRemove: () => void;
}

/** A recorded voice note as a tile: the base Voice Note in its attachment look (play, a wave you press to seek, the time, a remove ×; Delete removes it). */
export function VoiceTile({ item, onRemove }: VoiceTileProps) {
  const t = useMessages(enDataTextAreaBlocks);
  const sec = item.seconds ?? 8;
  const amps = useMemo(() => (item.bars && item.bars.length ? item.bars : taFakeAmps(80)), [item.bars]);
  const name = t('data.textAreaBlocks.voiceNote');
  return (
    <VoiceNote
      appearance="attachment"
      className={styles.tileVoice}
      duration={sec}
      peaks={amps}
      label={name}
      aria-label={t('data.textAreaBlocks.fileRemoveHint', { name: `${name}, ${sec}` })}
      data-id={item.id}
      removeLabel={t('data.textAreaBlocks.removeName', { name })}
      onRemove={onRemove}
    />
  );
}
