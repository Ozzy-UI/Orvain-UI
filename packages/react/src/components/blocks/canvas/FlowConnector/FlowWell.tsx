import type { HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import parts from '@orvain/styles/components/blocks/canvas/FlowConnector/FlowConnectorParts.module.css';

export interface FlowWellProps extends HTMLAttributes<HTMLDivElement> {
  /** A small label at the top of the well ("Inputs"). */
  label?: string | undefined;
}

/** A well: one part of a node's body, one inset in from the card edge. */
export function FlowWell({ label, className, children, ...rest }: FlowWellProps) {
  return (
    <div className={clsx(parts.well, className)} {...rest}>
      {label != null && <div className={parts.wellLabel}>{label}</div>}
      {children}
    </div>
  );
}
