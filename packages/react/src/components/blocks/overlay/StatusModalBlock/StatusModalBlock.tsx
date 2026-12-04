import { StatusModalView, type StatusModalBlockProps } from '../StatusModalParts';

/**
 * Status modal (refined): a notice of one status (error, warning, success or information) opened from the button on a page. A real dialog or alert dialog on a 40% scrim with a 5px blur: focus moves in and is trapped, Escape or Cancel closes it and focus returns to the button. No ×. "Don't show this again" is remembered per notice (with "Turn on" on the page), and the action answers with a toast, with Undo for a delete. On a phone the dialog is a floating bottom sheet.
 */
export function StatusModalBlock(props: StatusModalBlockProps) {
  return <StatusModalView look="refined" {...props} />;
}
