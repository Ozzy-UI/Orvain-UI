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
  /** The status switch moved to another status. */
  onStatusSelect?: (status: AlertStatus) => void;
  /** The alert was closed, by the button or by its timer. */
  onDismiss?: (status: AlertStatus) => void;
  /** "Show again" brought a closed alert back. */
  onShowAgain?: (status: AlertStatus) => void;
  /** A button of the alert was pressed (`primary`, `secondary` or `cancel`). */
  onAction?: (action: string, status: AlertStatus) => void;
  /** An expandable alert opened or closed. */
  onToggle?: (open: boolean, status: AlertStatus) => void;
}
