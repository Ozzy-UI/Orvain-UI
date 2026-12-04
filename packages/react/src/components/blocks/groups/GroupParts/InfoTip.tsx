import type { ReactNode } from 'react';
import { iconInfoCircle } from '@orvain/icons';
import { IconButton } from '../../../IconButton';
import { TooltipTrigger } from '../../../Tooltip';

export interface InfoTipProps {
  label: string;
  children: ReactNode;
}

/** The (i) button beside a label with its tooltip. */
export function InfoTip({ label, children }: InfoTipProps) {
  return (
    <TooltipTrigger content={children} openDelay={350} side="top" align="start" size="xs">
      <IconButton size={24} icon={iconInfoCircle} aria-label={label} />
    </TooltipTrigger>
  );
}
