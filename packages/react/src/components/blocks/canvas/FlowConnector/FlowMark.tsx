import type { LogoName } from '@orvain/assets';
import { AiMark, type AiMarkState } from '../../../AiMark';
import { Logo } from '../../../Asset';
import { StatusIcon } from '../../../StatusIcon';
import parts from '@orvain/styles/components/blocks/canvas/FlowConnector/FlowConnectorParts.module.css';

/* A piece FlowConnector and FlowConnectorLite are both built from. Internal. */

export interface FlowMarkProps {
  /** The Rising star (round) instead of an app tile. */
  agent?: boolean | undefined;
  /** The star's state while `agent`. */
  state?: AiMarkState | undefined;
  /** The app tile. */
  logo?: LogoName | undefined;
  /** It asks before it acts: the waiting badge on the mark's corner. */
  asks?: boolean | undefined;
  /** Star size and tile size. Default `sm` and `md`. */
  aiSize?: 'xs' | 'sm' | 'md' | undefined;
  tileSize?: 'sm' | 'md' | 'lg' | undefined;
}

/** A node's mark: a round AiMark or an app tile, with the waiting badge on its corner while it will ask first. */
export function FlowMark({ agent, state = 'idle', logo, asks, aiSize = 'sm', tileSize = 'md' }: FlowMarkProps) {
  const mark = agent ? (
    <AiMark appearance="star" size={aiSize} shape="round" state={state} />
  ) : logo ? (
    <Logo name={logo} appearance="tile" tileSize={tileSize} />
  ) : null;
  return (
    <span className={parts.mark} data-asks={asks ? '' : undefined}>
      {mark}
      {asks && <StatusIcon className={parts.askBadge} status="waiting" appearance="badge" aria-hidden="true" />}
    </span>
  );
}
