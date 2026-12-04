import { useEffect, useRef } from 'react';
import { clsx } from 'clsx';
import { STATUS_APP, type StatusModalLook } from '@orvain/utils';
import { iconComponent, iconDelete, iconUndo } from '@orvain/icons';
import { IconBase } from '../../../Icon/IconBase';
import { SpinnerInline } from '../../../Spinner/SpinnerInline';
import { FlatButton } from '../../../FlatButton';
import { Link } from '../../../Link';
import { inertProps } from '../../../../internal/inert';
import { StatusDialog } from './StatusDialog';
import { StatusSwitch } from './StatusSwitch';
import { SCENE_ICON } from './icons';
import { useStatusModal, type StatusModalBlockProps } from './useStatusModal';
import styles from '@orvain/styles/components/blocks/overlay/StatusModalBlock/StatusModalBlock.module.css';
import { Stack } from '../../../Stack';

/** One notice: the page with its button, the dialog it opens, the toast that answers. */
export interface StatusModalViewProps extends StatusModalBlockProps {
  look: StatusModalLook;
}

export function StatusModalView({ look, ...props }: StatusModalViewProps) {
  const toastRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const { ctrl, state, t, demo } = useStatusModal(look, props, toastRef);
  const { status } = state;
  const { scene } = demo;
  const showSwitch = props.showStatusSwitch ?? look !== 'refined';
  const dialogUp = state.phase === 'open' || state.phase === 'confirming' || state.phase === 'leaving';
  const preparing = state.phase === 'preparing';
  const strike = status === 'warning' && state.deleted;
  const muted = state.muted[status] && !strike;

  // Focus goes back to the page's button after the notice, the toast's Undo and "Turn on".
  const seen = useRef(state.returnFocus);
  useEffect(() => {
    if (seen.current === state.returnFocus) return;
    seen.current = state.returnFocus;
    triggerRef.current?.focus({ preventScroll: true });
  }, [state.returnFocus]);

  const trigLabel = strike ? t('data.statusModal.undo') : scene.trigger;
  const trigIcon = strike ? iconUndo : scene.triggerIcon === 'delete' ? iconDelete : null;
  const meta = strike ? t('data.statusModal.deletedJustNow') : status === 'success' && state.published ? `${t('data.statusModal.publishedJustNow')} · ${scene.meta}` : scene.meta;
  const trigSoft = strike || scene.triggerLook === 'secondary';

  return (
    <div className={styles.root} data-status={status}>
      {showSwitch ? (
        <div className={styles.bar} {...inertProps(dialogUp || preparing)}>
          <StatusSwitch status={status} onPick={(k) => ctrl.setStatus(k)} t={t} disabled={dialogUp} />
          <span className={styles.hint}>{t('data.statusModal.hint')}</span>
        </div>
      ) : null}
      <div className={styles.screen}>
        <div className={styles.page} role="group" aria-label={t('data.statusModal.page')} {...inertProps(dialogUp)}>
          <div className={styles.appbar}>
            <span className={styles.brandsq} aria-hidden="true">
              <IconBase icon={iconComponent} size={14} />
            </span>
            <div className={styles.crumbs}>
              <span>{STATUS_APP.workspace}</span>
              <span className={styles.crumbSep} aria-hidden="true">
                /
              </span>
              <span className={styles.crumbCur}>{scene.crumb}</span>
            </div>
            <span className={styles.avatar} role="img" aria-label={STATUS_APP.person}>
              {STATUS_APP.initials}
            </span>
          </div>
          <div className={styles.body}>
            <div className={styles.sc} key={`${status}`}>
              <div className={styles.scTop}>
                <div className={styles.scId}>
                  <span className={styles.isq} aria-hidden="true">
                    <IconBase icon={SCENE_ICON[scene.icon]} size={20} />
                  </span>
                  <Stack gap={2}>
                    <b className={styles.scTitle}>{strike ? <s>{scene.title}</s> : scene.title}</b>
                    <span className={styles.scMeta}>{meta}</span>
                  </Stack>
                </div>
                <div className={styles.trigWrap}>
                  <FlatButton
                    ref={triggerRef}
                    variant={trigSoft ? 'secondary' : 'primary'}
                    intent="neutral"
                    size="sm"
                    pill
                    leftIcon={false}
                    rightIcon={false}
                    swapLeftIcon={trigIcon ? <IconBase icon={trigIcon} size={16} /> : null}
                    className={clsx(styles.btn, trigSoft && styles.btnSoft, preparing && styles.isBusy)}
                    aria-haspopup={strike || muted ? undefined : 'dialog'}
                    aria-disabled={preparing || undefined}
                    aria-busy={preparing || undefined}
                    onClick={() => ctrl.press()}
                  >
                    <span className={styles.lbl}>
                      <span className={styles.idle}>{trigLabel}</span>
                      <span className={styles.busy}>
                        <SpinnerInline type="ring" size={14} aria-hidden="true" />
                        {scene.pre ?? ''}
                      </span>
                    </span>
                  </FlatButton>
                  {muted ? (
                    <span className={styles.mutedNote}>
                      {t('data.statusModal.askingOff')} ·{' '}
                      <Link variant="standalone" tone="muted" underline="always" leadingIcon="none" trailingIcon="none" className={styles.linkbtn} onClick={() => ctrl.unmute()}>
                        {t('data.statusModal.turnOn')}
                      </Link>
                    </span>
                  ) : null}
                </div>
              </div>
              <div>
                <div className={styles.overline}>{scene.overline}</div>
                <div className={styles.rows}>
                  {scene.rows.map((r) => (
                    <div key={r.name} className={styles.row}>
                      {r.lead === 'initials' ? <span className={styles.ini}>{r.mark}</span> : <span className={clsx(styles.rowDot, r.lead === 'good' && styles.rowDotGood)} />}
                      <span className={styles.rowName}>{r.name}</span>
                      <span className={styles.rowMeta}>{r.meta}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
        {dialogUp ? <StatusDialog look={look} status={status} demo={demo} state={state} ctrl={ctrl} t={t} trigger={triggerRef.current} toastHost={toastRef.current} /> : null}
        <div className={styles.toastHost} role="status" aria-live="polite" aria-label={t('data.statusModal.notifications')} ref={toastRef}>
          {state.toast ? (
            <div
              key={state.toast.id}
              data-toast=""
              data-status={state.toast.tone}
              className={clsx(
                styles.toast,
                !state.toast.undo && styles.toastPlain,
                state.toast.mode === 'measure' && styles.toastMeasure,
                state.toast.mode === 'still' && styles.toastStill,
                state.toast.mode === 'out' && styles.toastOut,
              )}
            >
              <i className={styles.toastDot} aria-hidden="true" />
              <span className={styles.toastText}>{state.toast.text}</span>
              {state.toast.undo ? (
                <FlatButton variant="soft" intent="inverse" size="xs" pill rightIcon={false} swapLeftIcon={<IconBase icon={iconUndo} size={14} />} onClick={() => ctrl.undo()}>
                  {t('data.statusModal.undo')}
                </FlatButton>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

