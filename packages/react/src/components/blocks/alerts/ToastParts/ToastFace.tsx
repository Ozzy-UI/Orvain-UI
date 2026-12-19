import { Fragment, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { CloseButton } from '../../../../internal/CloseButton';
import { FlatButton } from '../../../FlatButton';
import styles from '@orvain/styles/components/blocks/overlay/Toast/Toast.module.css';

/** Class hooks a block adds on top of the face's own (its container queries, motion and focus rules key on them). */
export interface ToastFaceClasses {
  root?: string | undefined;
  mark?: string | undefined;
  action?: string | undefined;
  close?: string | undefined;
  text?: string | undefined;
}

export interface ToastFaceProps {
  /** `island`: the words of the ink pill (ring, words, action, dismiss), drawn inside the pill the caller owns. The toast card is the raised Alert. */
  look: 'island';
  title: ReactNode;
  /** Id of the title, for `aria-labelledby` on the toast. */
  titleId?: string | undefined;
  description?: ReactNode;
  /** The case mark: the case's disc in its countdown ring. */
  mark: ReactNode;
  /** `island`: a new key replays the words' fade-in. */
  textKey?: string | undefined;
  /** The action's label; the action is drawn when this is set. */
  action?: ReactNode;
  actionIcon?: ReactNode;
  actionAttrs?: Record<string, unknown> | undefined;
  onAction?: (() => void) | undefined;
  dismissLabel: string;
  onDismiss?: (() => void) | undefined;
  dismissAttrs?: Record<string, unknown> | undefined;
  /** Escape on the action or the dismiss. */
  onEscape?: (() => void) | undefined;
  classes?: ToastFaceClasses | undefined;
}

/**
 * The words of the ink island pill. The base Toast and the Toast blocks draw their island through this part, so there
 * is no second drawing; its CSS lives in the Toast module. The toast card is the raised Alert.
 */
export function ToastFace({
  look, title, titleId, description, mark, textKey, action, actionIcon, actionAttrs, onAction, dismissLabel, onDismiss, dismissAttrs, onEscape, classes = {},
}: ToastFaceProps) {
  const escape = onEscape ? { onKeyDown: (e: { key: string; preventDefault: () => void }) => { if (e.key === 'Escape') { e.preventDefault(); onEscape(); } } } : {};
  void look;
  return (
      <Fragment>
        <span className={clsx(styles.islandRing, classes.mark)} aria-hidden="true">
          {mark}
        </span>
        <span key={textKey} className={clsx(styles.islandText, classes.text)}>
          <span id={titleId}>{title}</span>
          {description ? <span className={styles.islandDesc}>{description}</span> : null}
        </span>
        {action != null && action !== false ? (
          <FlatButton variant="secondary" surface="ink" size="xs" pill leftIcon={false} rightIcon={false} swapLeftIcon={actionIcon ?? null} className={clsx(styles.islandAction, classes.action)} onClick={onAction} {...actionAttrs} {...escape}>
            {action}
          </FlatButton>
        ) : null}
        <CloseButton label={dismissLabel} shape="round" intent="inverseOnDark" className={clsx(styles.islandClose, classes.close)} onClick={onDismiss} {...dismissAttrs} {...escape} />
      </Fragment>
  );
}
