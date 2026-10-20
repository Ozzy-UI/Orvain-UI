<script setup lang="ts">
import type { OverlayOpenChangeDetails } from '@orvain/utils';
import Modal from '../Modal/Modal.vue';
import type { ModalProps } from '../Modal/Modal.vue';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import type { FlatButtonIntent, FlatButtonProps } from '../../../FlatButton/FlatButton.vue';
import { useOverlayOpen } from '../../../../internal/useOverlayOpen';

export interface ConfirmModalProps extends ModalProps {
  /** Confirm button label. Defaults to 'Confirm'. */
  confirmLabel?: string;
  /** Cancel button label. Defaults to 'Cancel'. */
  cancelLabel?: string;
  /** Confirm button intent — use 'error' for destructive actions. Defaults to 'brand'.
   *  Pair it with `tone` so colour isn't the only signal. */
  intent?: FlatButtonIntent;
  /** Disable buttons while async work runs. */
  loading?: boolean;
  /** Overrides forwarded to every `<FlatButton>` rendered by this component (2 instances).
   *  @example <ConfirmModal :flat-button-props="{ variant: 'primary', intent: 'brand' }" /> */
  flatButtonProps?: Partial<FlatButtonProps>;
}

/*
 * A question that needs an explicit answer: role="alertdialog", backdrop
 * clicks don't dismiss (Cancel or Escape do; no × — Figma status modals have none, pass show-close-button to opt in), and focus starts on Cancel —
 * the least destructive action. All three can be overridden via props.
 * Cancel reports `openChange(false, { reason: 'cancel' })`.
 */
const props = withDefaults(defineProps<ConfirmModalProps>(), {
  open: undefined,
  defaultOpen: false,
  confirmLabel: 'Confirm',
  cancelLabel: 'Cancel',
  intent: 'brand',
  loading: false,
  align: 'left',
  role: 'alertdialog',
  showCloseButton: false,
  dismissOnBackdrop: false,
});

const emit = defineEmits<{
  /** The dialog asks to close: `'cancel'` (Cancel), `'escape'`, or `'close'` (× when shown). */
  (e: 'update:open', open: boolean): void;
  (e: 'openChange', open: boolean, details: OverlayOpenChangeDetails): void;
  /** Fired when the user confirms — mirrors the React `onConfirm` callback prop. */
  (e: 'confirm'): void;
}>();

const [isOpen, requestClose] = useOverlayOpen({
  open: () => props.open,
  defaultOpen: props.defaultOpen,
  onOpenChange: (open, details) => {
    emit('update:open', open);
    emit('openChange', open, details);
  },
  name: 'ConfirmModal',
});

defineSlots<{
  /** Optional richer body content — mirrors the React `children` prop. */
  default?(): unknown;
  /** Footer start slot — e.g. a "Don't show it again" Checkbox — mirrors the React `footerStart` prop. */
  footerStart?(): unknown;
  /** Replaces the tone's default glyph — mirrors the React `icon` prop. */
  icon?(): unknown;
  /** Overrides `title` inside the labelled heading. */
  title?(): unknown;
  /** Overrides `description` (still the aria-describedby target). */
  description?(): unknown;
  /** Overrides `footerNote` next to the info glyph. */
  footerNote?(): unknown;
}>();
</script>

<!-- While the action runs, Escape can't dismiss (Cancel is disabled too); the
     confirm button uses `loading` (not `disabled`) so focus stays and aria-busy is set. -->
<template>
  <Modal
    :open="isOpen"
    :title="title"
    :description="description"
    :tone="tone"
    :align="align"
    :header-size="headerSize"
    :footer-note="footerNote"
    :footer-layout="footerLayout"
    :role="role"
    :show-close-button="showCloseButton"
    :dismiss-on-backdrop="dismissOnBackdrop"
    :initial-focus="initialFocus"
    @open-change="(_: boolean, { reason }: OverlayOpenChangeDetails) => !loading && requestClose(reason)"
  >
    <template v-if="$slots.default" #default><slot /></template>
    <template v-if="$slots.icon" #icon><slot name="icon" /></template>
    <template v-if="$slots.footerStart" #footerStart><slot name="footerStart" /></template>
    <template v-if="$slots.title" #title><slot name="title" /></template>
    <template v-if="$slots.description" #description><slot name="description" /></template>
    <template v-if="$slots.footerNote" #footerNote><slot name="footerNote" /></template>
    <template #footer>
      <FlatButton
        size="sm"
        variant="secondary"
        intent="neutral"
        :label="cancelLabel"
        :left-icon="false"
        :right-icon="false"
        :disabled="loading"
        data-autofocus=""
        v-bind="flatButtonProps ?? {}"
        @click="requestClose('cancel')"
      />
      <FlatButton
        size="sm"
        variant="primary"
        :intent="intent"
        :label="loading ? 'Working…' : confirmLabel"
        :left-icon="false"
        :right-icon="false"
        :loading="loading"
        v-bind="flatButtonProps ?? {}"
        @click="emit('confirm')"
      />
    </template>
  </Modal>
</template>
