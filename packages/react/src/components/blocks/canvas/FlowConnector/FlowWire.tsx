import type { HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { CanvasNodePort } from '../../../CanvasNode';
import parts from '@orvain/styles/components/blocks/canvas/FlowConnector/FlowConnectorParts.module.css';

export interface FlowWireProps extends HTMLAttributes<HTMLSpanElement> {
  /** `solid` once the step before it is done, `dash` while data is on its way. */
  state: 'solid' | 'dash';
  /** Two port ids (a wire needs one at each end). */
  portIds: [string, string];
}

/** The static wire into a card from the one before it: a hairline with a CanvasNodePort at each end. */
export function FlowWire({ state, portIds, className, ...rest }: FlowWireProps) {
  return (
    <span className={clsx(parts.wire, className)} data-state={state} aria-hidden="true" {...rest}>
      <CanvasNodePort portId={portIds[0]} side="start" wired reached={state === 'solid'} />
      <CanvasNodePort portId={portIds[1]} side="end" wired reached={state === 'solid'} />
    </span>
  );
}
