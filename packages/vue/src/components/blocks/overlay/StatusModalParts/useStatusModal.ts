import { computed, onBeforeUnmount, onMounted, shallowRef, watch, type Ref } from 'vue';
import {
  enDataStatusModal,
  resolveStatusDemo,
  StatusModalController,
  type StatusKey,
  type StatusModalLook,
  type StatusModalState,
} from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import type { StatusModalBlockProps } from './types';

export function reducedMotion(): boolean {
  try {
    return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

export interface StatusModalHandlerFns {
  statusChange: (status: StatusKey) => void;
  confirm: (status: StatusKey) => void;
  cancel: (status: StatusKey) => void;
  undo: (status: StatusKey) => void;
}

/** Runs one notice's round trip (the controller in @orvain/utils) for a Vue view. */
export function useStatusModal(look: StatusModalLook, props: StatusModalBlockProps, emit: StatusModalHandlerFns, toastEl: Ref<HTMLElement | null>) {
  const translate = useMessages(enDataStatusModal);
  const ctrl = new StatusModalController({
    look,
    status: props.status ?? props.defaultStatus ?? 'error',
    reducedMotion,
    handlers: {
      onStatusChange: (s) => emit.statusChange(s),
      onConfirm: (s) => emit.confirm(s),
      onCancel: (s) => emit.cancel(s),
      onUndo: (s) => emit.undo(s),
    },
    canDismissToast: () => !toastEl.value?.contains(document.activeElement),
    demo: (k) => resolveStatusDemo(k, props.content),
    askAgain: (k) => translate('data.statusModal.askAgain', { status: translate(`data.statusModal.${k}`) }),
  });
  watch(
    () => props.noticeId,
    (id) => {
      ctrl.options.noticeId = id;
    },
    { immediate: true },
  );

  const state = shallowRef<StatusModalState>(ctrl.getSnapshot());
  let off: (() => void) | undefined;
  onMounted(() => {
    off = ctrl.subscribe(() => {
      state.value = ctrl.getSnapshot();
    });
    ctrl.hydrate();
  });
  onBeforeUnmount(() => {
    off?.();
    ctrl.dispose();
  });
  watch(
    () => props.status,
    (s) => {
      if (s) ctrl.syncStatus(s);
    },
  );

  const demo = computed(() => resolveStatusDemo(state.value.status, props.content));
  return { ctrl, state, translate, demo };
}
