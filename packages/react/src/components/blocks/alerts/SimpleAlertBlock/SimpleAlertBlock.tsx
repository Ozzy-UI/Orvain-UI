import { AlertView } from '../AlertParts/AlertView';
import type { AlertBlockProps } from '../AlertParts/types';

export type SimpleAlertBlockProps = AlertBlockProps;

/**
 * Simple alert, refined: one card at full width with a tinted status square, the title and one meta line ("Closes in 6 s", "Paused", "Stays until you close it"); a 3px bar along the bottom edge is the countdown. Closing it leaves a quiet "Alert closed, Show again" line.
 */
export function SimpleAlertBlock({
  status = 'success',
  showStatusSwitch = true,
  long = false,
  ...props
}: SimpleAlertBlockProps) {
  return (
    <AlertView
      kind="simple"
      look="refined"
      status={status}
      showStatusSwitch={showStatusSwitch}
      long={long}
      {...props}
    />
  );
}
