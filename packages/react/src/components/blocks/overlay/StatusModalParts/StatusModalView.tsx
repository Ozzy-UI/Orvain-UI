import { useEffect, useRef } from 'react';
import { clsx } from 'clsx';
import { STATUS_APP, type StatusModalLook } from '@orvain/utils';
import { iconComponent, iconDelete, iconUndo } from '@orvain/icons';
import { IconBase } from '../../../Icon/IconBase';
import { SpinnerInline } from '../../../Spinner/SpinnerInline';
import { FlatButton } from '../../../FlatButton';
import { Link } from '../../../Link';
import { Avatar } from '../../../Avatar';
import { Breadcrumbs } from '../../../Breadcrumbs';
import { IconTile } from '../../../IconTile';
import { ListRow } from '../../../ListRow';
import { Text } from '../../../Text';
import { ToastChip } from '../Toast/ToastChip';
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
          <StatusSwitch status={status} onPick={(k) => ctrl.setStatus(k)} t={t} />
          <Text size={12} weight="medium" tone="muted" className={styles.hint}>{t('data.statusModal.hint')}</Text>
        </div>
      ) : null}
      <div className={styles.screen}>
        <div className={styles.page} role="group" aria-label={t('data.statusModal.page')} {...inertProps(dialogUp)}>
          <div className={styles.appbar}>
            <IconTile icon={iconComponent} appearance="soft" intent="neutral" size={24} shape="rounded" />
            <Breadcrumbs className={styles.crumbs} items={[{ label: STATUS_APP.workspace }, { label: scene.crumb }]} />
            <Avatar className={styles.avatar} variant="text" size={28} name={STATUS_APP.person} initials={STATUS_APP.initials} />
          </div>
          <div className={styles.body}>
            <div className={styles.sc} key={`${status}`}>
              <div className={styles.scTop}>
                <div className={styles.scId}>
                  <IconTile icon={SCENE_ICON[scene.icon]} appearance="soft" intent="neutral" size={40} shape="rounded" />
                  <Stack gap={2}>
                    <Text as="b" size={14} weight="semiBold" leading={1.4} className={styles.scTitle}>{strike ? <s>{scene.title}</s> : scene.title}</Text>
                    <Text size={12} weight="medium" tone="muted" numeric className={styles.scMeta}>{meta}</Text>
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
                    className={clsx(styles.btn, preparing && styles.isBusy)}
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
                <Text size={12} tone="muted" leading={1.3} className={styles.eyebrow}>{scene.eyebrow}</Text>
                <div className={styles.rows}>
                  {scene.rows.map((r) => (
                    <ListRow
                      key={r.name}
                      as="div"
                      flush
                      size="sm"
                      className={styles.row}
                      leading={r.lead === 'initials' ? <Avatar variant="text" size={24} name={r.name} initials={r.mark ?? ''} aria-hidden="true" /> : undefined}
                      title={r.name}
                      meta={r.meta}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
        {dialogUp ? <StatusDialog look={look} status={status} demo={demo} state={state} ctrl={ctrl} t={t} trigger={triggerRef.current} toastHost={toastRef.current} /> : null}
        <div className={styles.toastHost} role="status" aria-live="polite" aria-label={t('data.statusModal.notifications')} ref={toastRef}>
          {state.toast ? (
            <ToastChip
              key={state.toast.id}
              data-toast=""
              // The host above is the one polite live region; the chip does not announce a second time.
              role="presentation"
              className={clsx(
                styles.toast,
                state.toast.mode === 'measure' && styles.toastMeasure,
                state.toast.mode === 'still' && styles.toastStill,
              )}
              // A done or restored note is a success; the "ask again" note is plain info.
              status={state.toast.tone === 'neutral' ? 'info' : 'success'}
              title={state.toast.text}
              action={state.toast.undo ? { label: t('data.statusModal.undo'), icon: iconUndo, onClick: () => ctrl.undo() } : undefined}
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}

