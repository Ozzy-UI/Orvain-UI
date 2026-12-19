import { iconChevronDown } from '@orvain/icons';
import { enGeneralAgent } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { IconButton } from '../../../IconButton';
import { IconBase } from '../../../Icon/IconBase';
import shell from '@orvain/styles/components/blocks/agent/AgentShell.module.css';

export interface AgentFoldToggleProps {
  /** The block is folded into its header. */
  folded: boolean;
  onToggle: () => void;
}

/** The fold chevron at the end of an agent block's ink header (an `actions` item of AgentHeader). Internal. */
export function AgentFoldToggle({ folded, onToggle }: AgentFoldToggleProps) {
  const t = useMessages(enGeneralAgent);
  return (
    <IconButton
      className={shell.foldToggle}
      look="tertiary"
      intent="neutral"
      surface="ink"
      size={28}
      shape="round"
      aria-expanded={!folded}
      aria-label={folded ? t('general.agent.unfold') : t('general.agent.fold')}
      onClick={onToggle}
    >
      <IconBase className={shell.chevron} icon={iconChevronDown} size="md" aria-hidden="true" />
    </IconButton>
  );
}
