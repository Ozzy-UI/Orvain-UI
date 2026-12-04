import type { StatusKey, StatusModalContent } from '@orvain/utils';

/** Props shared by the three status modal blocks. */
export interface StatusModalBlockProps {
  /** The notice the block shows: `error`, `warning`, `success` or `info`. Follows the prop when it changes. */
  status?: StatusKey;
  /** Initial status when `status` is not given (the switch changes it from there). Default `error`. */
  defaultStatus?: StatusKey;
  /** Draws the status switch above the screen. Off for the single-status blocks, on for the morph and stakes blocks. */
  showStatusSwitch?: boolean;
  /** Replaces words and demo data per status (see `STATUS_DEMO` in @orvain/utils); anything left out keeps the demo. */
  content?: StatusModalContent;
  /** Which notice "Don't show this again" remembers; one localStorage key per notice. Default: the block's look. */
  noticeId?: string;
}

/** Events shared by the three blocks. */
export interface StatusModalBlockEmits {
  /** Fires when the status switch picks another status (v-model:status). */
  'update:status': [status: StatusKey];
  /** Fires when the status switch picks another status. */
  statusChange: [status: StatusKey];
  /** The primary was confirmed (after the button's fill, before the notice closes). */
  confirm: [status: StatusKey];
  /** Cancel, Escape or a click on the scrim closed the notice. */
  cancel: [status: StatusKey];
  /** The toast's Undo (or the page's Undo button) restored what was deleted. */
  undo: [status: StatusKey];
}
