import type { AlertBlockCopy, AlertBlockLabels, AlertStatus } from '@orvain/utils';

export interface AlertBlockProps {
  /** The status shown first (the switch above the screen changes it). Default `success`. */
  status?: AlertStatus;
  /** Stress copy: every slot gets its long text. */
  long?: boolean;
  /** Show the status switch above the screen. Default true. */
  showStatusSwitch?: boolean;
  /** Replaces any of the demo content, per status. */
  copy?: Partial<AlertBlockCopy>;
  /** Replaces the words around the content (Dismiss, Closes in, Show again…). Default: the active language. */
  labels?: Partial<AlertBlockLabels>;
  className?: string;
}
