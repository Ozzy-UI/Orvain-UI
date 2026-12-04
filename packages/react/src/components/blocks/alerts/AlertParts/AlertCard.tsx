import { clsx } from 'clsx';
import type { AlertBlockCopy, AlertBlockLabels, AlertKind, AlertLook, AlertMachine } from '@orvain/utils';
import { Alert } from '../../../Alert';
import { FlatButton } from '../../../FlatButton';
import { ProgressBar } from '../../../ProgressBar';
import { ProgressRing } from '../../../ProgressRing';
import { SpinnerInline } from '../../../Spinner/SpinnerInline';
import { Gl } from './Gl';
import { useStore } from './useStore';
import { KeyValueItem, KeyValueList } from '../../../KeyValueList';
import styles from '@orvain/styles/components/blocks/alerts/AlertBlocks/AlertBlocks.module.css';
import { VisuallyHidden } from '../../../VisuallyHidden';
import { Badge } from '../../../Badge';

const DIR = { refined: 'r', ring: 'g', wash: 'w' } as const;

export interface AlertCardProps {
  machine: AlertMachine;
  look: AlertLook;
  kind: AlertKind;
  long: boolean;
  copy: AlertBlockCopy;
  labels: AlertBlockLabels;
}

/**
 * The alert of the nine alert blocks, drawn with the shared Alert (`card` look for refined and ring, `wash` for
 * wash). What stays here is the blocks' own content: the countdown line, the timer bar, ring and wipe, the job
 * progress, the facts and the timeline.
 */
export function AlertCard({ machine, look, kind, long, copy, labels: L }: AlertCardProps) {
  const snap = useStore(machine);
  const dir = DIR[look];
  const st = snap.cur;
  const timed = !!snap.total;
  const busy = snap.phase === 'busy';
  const role = st === 'error' && !busy ? 'alert' : 'status';
  const secVariant = dir === 'w' ? 'tertiary' : 'soft';

  /* the words for this status */
  const simple = copy.simple[st];
  const act = copy.actions[snap.base];
  const exp = copy.expandable[st];

  const meta = (openText?: string) =>
    !timed ? (
      <span className={styles.meta}>{L.staysOpen}</span>
    ) : (
      <span className={styles.meta} aria-hidden="true">
        <span className={styles.run}>
          {L.closesIn}{' '}
          <b key={snap.secKey} className={snap.secKey > 0 ? styles.tick : undefined}>
            {snap.secs}
          </b>{' '}
          {L.seconds}
        </span>
        <span className={styles.pzd}>{openText || L.paused}</span>
      </span>
    );
  /* Ring: the × carries the countdown (a Progress Ring; the block runs its arc frame by frame through --f) */
  const ringX = dir === 'g' && timed;
  const ring = <ProgressRing className={styles.ring} value={1} max={1} size={32} radius={15} />;
  const srTimer = timed ? (
    <VisuallyHidden>{L.timerNote.replace('{n}', String(Math.round(snap.total / 1000)))}</VisuallyHidden>
  ) : null;
  const primaryBtn = (label: string) => (
    <FlatButton
      variant="primary"
      intent="neutral"
      size="xs"
      pill
      leftIcon={false}
      rightIcon={false}
      className={clsx(styles.btn, snap.busy && look !== 'wash' && styles['is-busy'])}
      aria-disabled={snap.busy && look !== 'wash' ? true : undefined}
      onClick={(e) => machine.press(document.activeElement === e.currentTarget)}
    >
      <span className={styles.lbl}>
        <span className={styles.idle}>{label}</span>
        <span className={styles.busy}>
          <SpinnerInline type="arc" size={14} aria-hidden="true" />
          {L.working}
        </span>
      </span>
    </FlatButton>
  );
  const secBtn = (label: string, onClick: () => void) => (
    <FlatButton variant={secVariant} intent="neutral" size="xs" pill leftIcon={false} rightIcon={false} className={styles.btn} onClick={onClick}>
      {label}
    </FlatButton>
  );

  let title: React.ReactNode;
  let body: React.ReactNode = null;
  let actions: React.ReactNode = null;
  let metaLine: React.ReactNode = null;
  let details: React.ReactNode = null;
  let titleAddon: React.ReactNode = null;
  let withRing = ringX;
  if (kind === 'simple') {
    title = long ? simple.L : simple.t;
    if (dir === 'r') metaLine = meta();
  } else if (kind === 'actions') {
    const phaseDone = snap.phase === 'done';
    title = phaseDone ? act.dt : busy ? `${act.bt}…` : long ? act.Lt : act.t;
    body = busy ? (
      <div className={styles.prog}>
        <ProgressBar className={styles.pt} size="sm" value={snap.pct} aria-label={act.job} />
        <div className={styles.pl}>
          <span>
            {act.job} ·{' '}
            <span>{snap.eta === 1 ? L.secondLeft : L.secondsLeft.replace('{n}', String(snap.eta))}</span>
          </span>
          <b>{snap.pct}%</b>
        </div>
      </div>
    ) : (
      phaseDone ? act.db : long ? act.Lb : act.b
    );
    if (busy) actions = secBtn(L.cancel, () => machine.cancel());
    else if (!phaseDone)
      actions = (
        <>
          {primaryBtn(long ? act.Lp : act.p)}
          {secBtn(long ? act.Ls : act.s, () => machine.secondary('secondary'))}
        </>
      );
    if (dir === 'r') metaLine = meta();
  } else {
    title = long ? exp.Lt : exp.t;
    body = long ? exp.Lb : exp.b;
    actions = (
      <>
        <FlatButton variant="primary" intent="neutral" size="xs" pill leftIcon={false} rightIcon={false} className={styles.btn} onClick={() => machine.secondary('primary')}>
          {exp.p}
        </FlatButton>
        {secBtn(exp.s, () => machine.secondary('secondary'))}
      </>
    );
    if (dir === 'r') {
      metaLine = meta(L.pausedOpen);
      withRing = false;
    } else {
      details =
        dir === 'g' ? (
          <KeyValueList className={styles.facts} labelStyle="eyebrow" size="sm" columns={3}>
            {exp.f.map(([k, v]) => (
              <KeyValueItem key={k} label={k}>
                {v}
              </KeyValueItem>
            ))}
          </KeyValueList>
        ) : (
          <ol className={styles.tl}>
            {exp.tl.map(([tm, e, k]) => (
              <li key={`${tm}${e}`} className={k ? styles.key : undefined}>
                <time>{tm}</time>
                <i aria-hidden="true" />
                <span>{e}</span>
              </li>
            ))}
          </ol>
        );
      if (dir === 'g')
        titleAddon = (
          <Badge className={styles.pintag} intent="neutral" appearance="soft" pill size="2xs" type="leftIcon" leadingIcon={<Gl n="pin" size={12} />} aria-hidden="true">
            {L.pinned}
          </Badge>
        );
    }
  }
  // The actions body is a job panel while busy (a div, so it can't sit in the body paragraph).
  const bodyIsPanel = kind === 'actions' && busy;

  return (
    <Alert
      look={dir === 'w' ? 'wash' : 'card'}
      intent={st}
      title={title}
      meta={metaLine}
      extra={
        <>
          {bodyIsPanel ? body : null}
          {srTimer}
        </>
      }
      actions={actions}
      actionsPlacement={kind === 'actions' ? (dir === 'r' ? 'footer' : dir === 'g' ? 'inline' : 'below') : 'below'}
      busy={busy}
      {...(kind === 'expandable' ? { expandable: dir === 'r' ? ('toggle' as const) : ('header' as const) } : {})}
      open={snap.open}
      onToggle={() => machine.toggle()}
      details={details}
      clampBody={kind === 'expandable'}
      showDetailsLabel={L.showDetails}
      hideDetailsLabel={L.hideDetails}
      titleAddon={titleAddon}
      onDismiss={() => machine.dismiss()}
      dismissAriaLabel={L.dismiss}
      dismissAdornment={withRing ? ring : null}
      {...(withRing ? { dismissClassName: styles.rx } : {})}
      before={dir === 'w' ? <span className={styles.wf} aria-hidden="true" /> : null}
      after={
        dir === 'r' && timed ? (
          <span className={styles.tbar} aria-hidden="true">
            <ProgressBar as="span" size="3" value={100} valueVar="--f" aria-hidden="true" />
          </span>
        ) : null
      }
      contentKey={snap.inner}
      className={clsx(
        styles.al,
        dir === 'w' && styles.w,
        snap.morph && styles.morph,
        snap.paused && styles.paused,
        snap.open && styles.open,
        snap.out && styles.out,
      )}
      role={role}
      onMouseEnter={() => machine.setHover(true)}
      onMouseLeave={() => machine.setHover(false)}
      onFocus={(e) => machine.setFocus(e.target !== e.currentTarget)}
      onBlur={(e) => {
        const to = e.relatedTarget as Node | null;
        machine.setFocus(!!to && e.currentTarget.contains(to) && to !== e.currentTarget);
      }}
    >
      {bodyIsPanel ? null : body}
    </Alert>
  );
}
