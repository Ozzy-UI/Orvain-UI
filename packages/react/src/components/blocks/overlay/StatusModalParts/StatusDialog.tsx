import { useEffect, useId, useRef, useState } from 'react';
import { clsx } from 'clsx';
import {
  attachHold,
  FOLD_BACK_MS,
  FOLD_TOAST_MS,
  morphIn,
  morphOut,
  type OrvainTranslate,
  type StatusDemo,
  type StatusKey,
  type StatusModalController,
  type StatusModalLook,
  type StatusModalState,
} from '@orvain/utils';
import { IconBase } from '../../../Icon/IconBase';
import { FlatButton } from '../../../FlatButton';
import { CheckboxWithLabel } from '../../../CheckboxWithLabel';
import { useIsomorphicLayoutEffect } from '../../../../internal/useIsomorphicLayoutEffect';
import { Modal } from '../Modal';
import { StatusEvidence } from './StatusEvidence';
import { StatusLabel } from './StatusLabel';
import { STATUS_ICON } from './icons';
import { reducedMotion } from './useStatusModal';
import styles from '@orvain/styles/components/blocks/overlay/StatusModalBlock/StatusModalBlock.module.css';
import { VisuallyHidden } from '../../../VisuallyHidden';

export interface StatusDialogProps {
  look: StatusModalLook;
  status: StatusKey;
  demo: StatusDemo;
  state: StatusModalState;
  ctrl: StatusModalController;
  t: OrvainTranslate;
  /** The page's button the notice opens from. */
  trigger: HTMLElement | null;
  /** The toast region the dialog folds into. */
  toastHost: HTMLElement | null;
}

/** The card's parts the shared-element motion uses: the card, what it holds, the Scrim. */
function parts(dialog: HTMLDialogElement | null) {
  const card = dialog?.querySelector<HTMLElement>('[data-part="surface"]') ?? null;
  return {
    card,
    inner: card ? (Array.from(card.children) as HTMLElement[]) : [],
    scrim: dialog?.querySelector<HTMLElement>('[data-scrim]') ?? null,
  };
}

/**
 * The notice: the library `Modal`, shown in the block's screen (`contained`) with the status
 * look and the phone sheet. Mounted only while the notice is open; it stays open through the
 * block's own leave phase and is unmounted when that ends.
 */
export function StatusDialog({ look, status, demo, state, ctrl, t, trigger, toastHost }: StatusDialogProps) {
  const uid = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const okRef = useRef<HTMLButtonElement>(null);
  const [mute, setMute] = useState(false);
  const muteRef = useRef(mute);
  muteRef.current = mute;
  const { copy } = demo;
  const holdToConfirm = look === 'stakes' && !!demo.danger;
  const confirming = state.phase === 'confirming' || (state.phase === 'leaving' && state.leaving === 'confirm');
  const closing = state.phase === 'leaving' && !state.animated;

  // Opens (after Modal has shown the card and moved focus in): the morph grows from the button.
  useIsomorphicLayoutEffect(() => {
    const { card, inner } = parts(dialogRef.current);
    if (look === 'morph' && trigger && card) morphIn(card, inner, trigger, reducedMotion());
    return () => {
      trigger?.removeAttribute('data-ghost');
    };
  }, [look, trigger]);

  // Closes with the shared-element motion (morph): back into the button, or into the toast.
  useEffect(() => {
    if (state.phase !== 'leaving' || !state.animated) return;
    const { card, inner, scrim } = parts(dialogRef.current);
    if (!card || !trigger) {
      ctrl.finish();
      return;
    }
    const toast = state.leaving === 'confirm' ? toastHost?.querySelector<HTMLElement>('[data-toast]') : null;
    const target = toast ?? trigger;
    const done = () => {
      trigger.removeAttribute('data-ghost');
      ctrl.finish();
    };
    morphOut(card, inner, scrim, target, getComputedStyle(target).backgroundColor, toast ? FOLD_TOAST_MS : FOLD_BACK_MS, done);
  }, [state.phase, state.animated, state.leaving, ctrl, trigger, toastHost]);

  // Press and hold (stakes, destructive).
  useEffect(() => {
    const el = okRef.current;
    if (!el || !holdToConfirm) return;
    return attachHold(el, {
      onComplete: () => ctrl.confirm(muteRef.current),
      disabled: () => ctrl.state.phase !== 'open',
    });
  }, [holdToConfirm, ctrl]);

  const check = (
    <CheckboxWithLabel
      brand
      className={styles.check}
      label={t('data.statusModal.dontShow')}
      checked={mute}
      onCheckedChange={setMute}
    />
  );
  const okFocus = demo.focus === 'ok';
  const actions = (
    <>
      <FlatButton
        variant="secondary"
        intent="neutral"
        size="sm"
        pill
        leftIcon={false}
        rightIcon={false}
        className={clsx(styles.btn, styles.btnSoft)}
        data-autofocus={!okFocus ? '' : undefined}
        onClick={() => ctrl.cancel(mute)}
      >
        <span className={styles.lbl}>{copy.cancel}</span>
      </FlatButton>
      <FlatButton
        ref={okRef}
        variant="primary"
        intent={demo.danger ? 'error' : 'neutral'}
        size="sm"
        pill
        leftIcon={false}
        rightIcon={false}
        className={clsx(styles.btn, confirming && styles.isBusy, confirming && look !== 'refined' && styles.go, holdToConfirm && styles.hold)}
        data-autofocus={okFocus ? '' : undefined}
        aria-disabled={confirming || undefined}
        aria-busy={confirming || undefined}
        aria-describedby={holdToConfirm ? `${uid}-hold` : undefined}
        onClick={holdToConfirm ? undefined : () => ctrl.confirm(mute)}
      >
        <StatusLabel idle={holdToConfirm ? (copy.hold ?? copy.ok) : copy.ok} busy={copy.busy} fill={look !== 'refined'} />
      </FlatButton>
      {holdToConfirm ? (
        <VisuallyHidden id={`${uid}-hold`}>
          {t('data.statusModal.holdHint')}
        </VisuallyHidden>
      ) : null}
    </>
  );

  return (
    <Modal
      ref={dialogRef}
      open
      contained
      sheet
      look="status"
      role={demo.role}
      align={demo.centred ? 'center' : 'left'}
      // Morph is the 400px card; stakes leads with its evidence and draws no tile.
      {...(look === 'morph' ? { size: 'sm' as const } : null)}
      {...(look === 'stakes'
        ? { lead: <StatusEvidence status={status} evidence={demo.evidence} /> }
        : { tone: status, icon: <IconBase icon={STATUS_ICON[status]} size={look === 'morph' ? 20 : 22} /> })}
      title={copy.title}
      description={copy.body}
      footerStart={check}
      footer={actions}
      showCloseButton={false}
      // An alert dialog needs an answer; a plain dialog closes on a press outside.
      dismissOnBackdrop={demo.role === 'dialog'}
      initialFocus="[data-autofocus]"
      // Escape and a press on the scrim answer with a cancel.
      onOpenChange={(next) => {
        if (!next) ctrl.cancel(muteRef.current);
      }}
      className={clsx(styles.dlg, look === 'morph' && styles.morph, look === 'stakes' && styles.stakes, demo.centred && styles.ctr)}
      data-status={status}
      data-closing={closing ? '' : undefined}
    />
  );
}
