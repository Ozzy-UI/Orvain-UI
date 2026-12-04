import { iconCopy } from '@orvain/icons';
import { COPY_DONE_MS, enDataColor } from '@orvain/utils';
import { IconButton } from '../../../IconButton';
import { useMessages } from '../../../../internal/useMessages';
import { useColorRoot, useTip } from './ColorRoot';

/* ── copy, eyedropper, close ──────────────────────────────────────────── */

export interface CopyButtonProps { get: () => string; label?: string; tip?: string; small?: boolean }

/** Copy (IconButton `copy`): the icon turns into a tick for the copy time, the block's tip says "Copied" and its live region the value. */
export function CopyButton({ get, label, tip, small }: CopyButtonProps) {
  const t = useMessages(enDataColor);
  const { say, showTip } = useColorRoot();
  const tipProps = useTip();
  return (
    <IconButton
      icon={iconCopy}
      shape="round"
      size={small ? 28 : 32}
      aria-label={label ?? t('data.color.copy')}
      {...tipProps(tip ?? t('data.color.copy'))}
      copy={get}
      copyAnnounce={false}
      onCopied={(v) => say(t('data.color.copiedValue', { value: v }))}
      onClick={(e) => showTip(e.currentTarget, 0, t('data.color.copied'), COPY_DONE_MS)}
    />
  );
}
