import type { ReactNode } from 'react';
import { TooltipTrigger } from '../../../Tooltip';
import { KbdKey } from '../../../KbdKey';
import styles from '@orvain/styles/components/blocks/lists/ListParts/ListParts.module.css';

/**
 * A dark tooltip (the library Tooltip, as a pill) on hover and keyboard focus: shown after a short
 * delay on hover and at once on keyboard focus, dismissed by Escape and kept inside the window
 * (it flips and shifts). Wraps one control or text. Internal to the list blocks.
 */
export interface ListTipProps {
  /** The tooltip text (the full date, "Mark as read"). */
  label: string;
  /** A keycap after the text ("U"). */
  shortcut?: string;
  /** The control or text it hangs from. */
  children: ReactNode;
}

export function ListTip({ label, shortcut, children }: ListTipProps) {
  return (
    <TooltipTrigger
      content={label}
      shortcut={shortcut ? <KbdKey size="2xs" surface="ink" label={shortcut} /> : undefined}
      theme="dark"
      pill
      side="top"
      align="center"
      openDelay={450}
      shareEscape
      wrapperClassName={styles.tipAnchor}
    >
      {children}
    </TooltipTrigger>
  );
}
