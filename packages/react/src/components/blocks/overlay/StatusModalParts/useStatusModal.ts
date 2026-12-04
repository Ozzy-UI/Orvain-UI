import { useEffect, useState, useSyncExternalStore } from 'react';
import {
  enDataStatusModal,
  resolveStatusDemo,
  StatusModalController,
  type StatusKey,
  type StatusModalContent,
  type StatusModalLook,
  type StatusModalState,
} from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';

export interface StatusModalBlockProps {
  /** The notice the block shows: `error`, `warning`, `success` or `info`. Follows the prop when it changes. */
  status?: StatusKey;
  /** Initial status when `status` is not given (the switch changes it from there). Default `error`. */
  defaultStatus?: StatusKey;
  /** Fires when the status switch picks another status. */
  onStatusChange?: (status: StatusKey) => void;
  /** Draws the status switch above the screen. Off for the single-status blocks, on for the morph and stakes blocks. */
  showStatusSwitch?: boolean;
  /** Replaces words and demo data per status (see `STATUS_DEMO` in @orvain/utils); anything left out keeps the demo. */
  content?: StatusModalContent;
  /** Which notice "Don't show this again" remembers; one localStorage key per notice. Default: the block's look. */
  noticeId?: string;
  /** The primary was confirmed (after the button's fill, before the notice closes). */
  onConfirm?: (status: StatusKey) => void;
  /** Cancel, Escape or a click on the scrim closed the notice. */
  onCancel?: (status: StatusKey) => void;
  /** The toast's Undo (or the page's Undo button) restored what was deleted. */
  onUndo?: (status: StatusKey) => void;
  className?: string;
}

export function reducedMotion(): boolean {
  try {
    return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

/** Runs one notice's round trip (the controller in @orvain/utils) for a React view. */
export function useStatusModal(look: StatusModalLook, props: StatusModalBlockProps, toastRef: { current: HTMLElement | null }) {
  const { status, defaultStatus, onStatusChange, noticeId, content, onConfirm, onCancel, onUndo } = props;
  const t = useMessages(enDataStatusModal);
  const [ctrl] = useState(() => new StatusModalController({ look, status: status ?? defaultStatus ?? 'error' }));
  ctrl.options.look = look;
  ctrl.options.noticeId = noticeId;
  ctrl.options.reducedMotion = reducedMotion;
  ctrl.options.handlers = { onStatusChange, onConfirm, onCancel, onUndo };
  ctrl.options.demo = (k) => resolveStatusDemo(k, content);
  ctrl.options.askAgain = (k) => t('data.statusModal.askAgain', { status: t(`data.statusModal.${k}`) });
  ctrl.options.canDismissToast = () => !toastRef.current?.contains(document.activeElement);

  const state: StatusModalState = useSyncExternalStore(ctrl.subscribe, ctrl.getSnapshot, ctrl.getSnapshot);
  useEffect(() => {
    ctrl.hydrate();
    return () => ctrl.dispose();
  }, [ctrl]);
  useEffect(() => {
    if (status) ctrl.syncStatus(status);
  }, [ctrl, status]);

  return { ctrl, state, t, demo: resolveStatusDemo(state.status, content) };
}
