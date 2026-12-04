import type { ReactNode } from 'react';
import { TooltipTrigger } from '../../../Tooltip';

export interface CompactTipProps {
  label: string;
  children: ReactNode;
}

/** A delayed tooltip above a control (450 ms on hover, at once on keyboard focus). Internal to the compact rows blocks. */
export function CompactTip({ label, children }: CompactTipProps) {
  return (
    <TooltipTrigger content={label} side="top" align="center" openDelay={450}>
      {children}
    </TooltipTrigger>
  );
}
