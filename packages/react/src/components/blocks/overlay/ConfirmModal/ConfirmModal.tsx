import { forwardRef, type ReactNode } from 'react';
import { Modal, type ModalProps } from '../Modal';
import { FlatButton, type FlatButtonIntent, type FlatButtonProps } from '../../../FlatButton';
import { useOverlayOpen } from '../../../../internal/useOverlayOpen';

export interface ConfirmModalProps extends Omit<ModalProps, 'footer' | 'children'> {
  /** Confirm button label. Defaults to 'Confirm'. */
  confirmLabel?: string;
  /** Cancel button label. Defaults to 'Cancel'. */
  cancelLabel?: string;
  /** Confirm button intent — use 'error' for destructive actions. Defaults to 'brand'.
   *  Pair it with `tone` so colour isn't the only signal. */
  intent?: FlatButtonIntent;
  /** Called when the user confirms. */
  onConfirm: () => void;
  /** Optional richer body content (replaces description position). */
  children?: ReactNode;
  /** Disable buttons while async work runs. */
  loading?: boolean;
  /** Overrides forwarded to every `<FlatButton>` rendered by this component (2 instances).
   *  @example <ConfirmModal flatButtonProps={{ variant: 'primary', intent: 'brand' variant: 'primary' }} /> */
  flatButtonProps?: Partial<FlatButtonProps>;
}

/**
 * A question that needs an explicit answer: role="alertdialog", backdrop
 * clicks don't dismiss (Cancel or Escape do; no × — Figma status modals have none, pass showCloseButton to opt in), and focus starts on Cancel —
 * the least destructive action. All three can be overridden via props.
 * Cancel reports `onOpenChange(false, { reason: 'cancel' })`.
 */
export const ConfirmModal = forwardRef<HTMLDialogElement, ConfirmModalProps>(
  (
    {
      confirmLabel = 'Confirm',
      cancelLabel = 'Cancel',
      intent = 'brand',
      onConfirm,
      open,
      defaultOpen,
      onOpenChange,
      loading = false,
      flatButtonProps,
      align = 'left',
      role = 'alertdialog',
      ...rest
    },
    ref,
  ) => {
    const [isOpen, requestClose] = useOverlayOpen({ open, defaultOpen, onOpenChange, name: 'ConfirmModal' });
    return (
      <Modal
        ref={ref}
        role={role}
        align={align}
        dismissOnBackdrop={false}
        showCloseButton={false}
        open={isOpen}
        // While the action runs, Escape can't dismiss (Cancel is disabled too).
        onOpenChange={(_, { reason }) => { if (!loading) requestClose(reason); }}
        footer={(
          <>
            <FlatButton size="sm" variant="secondary" intent="neutral" label={cancelLabel} leftIcon={false} rightIcon={false} onClick={() => requestClose('cancel')} disabled={loading} data-autofocus="" {...flatButtonProps} />
            {/* `loading` (not `disabled`) keeps focus on the pressed button and announces aria-busy. */}
            <FlatButton size="sm" variant="primary"   intent={intent} label={loading ? 'Working…' : confirmLabel} leftIcon={false} rightIcon={false} onClick={onConfirm} loading={loading} {...flatButtonProps} />
          </>
        )}
        {...rest}
      />
    );
  },
);
ConfirmModal.displayName = 'ConfirmModal';
