import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { AGENT_STATUS_GLYPHS, enGeneralAgent, roundedRectPath, type AgentStatus } from '@orvain/utils';
import { useMessages } from '../../internal/useMessages';
import { statusWordKey } from './statusWords';
import { SpinnerInline } from '../Spinner/SpinnerInline';
import styles from '@orvain/styles/components/StatusIcon/StatusIcon.module.css';

/** Where a task is: `pending`, `running`, `waiting` (needs you), `done`,
 *  `failed`, `paused`, `skipped`; or a finding's severity: `critical`,
 *  `warning` (should fix), `note`. */
export type StatusIconStatus = AgentStatus;
/** `icon` (16px), `badge` (15px, on a tile's corner) or `outline` (a ring
 *  around a tile that fills with `progress`). */
export type StatusIconAppearance = 'icon' | 'badge' | 'outline';

export interface StatusIconProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  status: StatusIconStatus;
  /** Default `icon`. */
  appearance?: StatusIconAppearance;
  /** `outline` only: how far the task is, 0 to 1. The ring fills clockwise from 12 o'clock. */
  progress?: number;
  /** `outline` only: the wrapped tile's side and corner radius in px, so the ring
   *  stays concentric with it. Default 30 and 9 (a `md` Logo tile). */
  tileSize?: number;
  tileRadius?: number;
  /** Accessible name. Default the status word ("Running", "Needs you").
   *  An `outline` without a label is decorative (the row around it says the status). */
  label?: string;
  /** `outline`: the tile (a Logo tile or an AiMark star). */
  children?: ReactNode;
}

const GAP = 4;

function Glyph({ status, badge }: { status: StatusIconStatus; badge?: boolean }) {
  const g = AGENT_STATUS_GLYPHS[status];
  // Running: the library Spinner (an arc on a track), filling the icon box.
  if (g.base === 'spinner') return <SpinnerInline type="arc" track size={16} className={styles.spinner} aria-hidden="true" />;
  return (
    <svg className={styles.svg} viewBox="0 0 16 16" aria-hidden="true" focusable="false" data-base={g.base}>
      {g.base === 'disc' && <circle className={styles.disc} cx="8" cy="8" r={badge ? 8 : 7.25} />}
      {g.base === 'ring' && <circle className={styles.ring} cx="8" cy="8" r="6.5" />}
      {g.base === 'dashed' && <circle className={clsx(styles.ring, styles.dashed)} cx="8" cy="8" r="6.5" />}
      {g.strokes.map((d, i) => (
        <path key={d} className={clsx(styles.glyph, g.draw && i === 0 && styles.check)} d={d} />
      ))}
      {g.dot && <circle className={styles.glyphFill} cx={g.dot[0]} cy={g.dot[1]} r={g.dot[2]} />}
    </svg>
  );
}

/**
 * StatusIcon — the small mark that says where a task is: a spinner while it
 * runs, a check that draws itself when it is done, a red cross, an amber "!"
 * when it needs you. As a `badge` it sits on a tile's corner; as an `outline`
 * it rings a tile and fills with the task's progress.
 */
export const StatusIcon = forwardRef<HTMLSpanElement, StatusIconProps>(
  ({ status, appearance = 'icon', progress, tileSize = 30, tileRadius = 9, label, children, className, ...rest }, ref) => {
    const t = useMessages(enGeneralAgent);
    const word = label ?? t(statusWordKey(status));
    if (appearance === 'outline') {
      const side = tileSize + GAP * 2;
      const p = progress == null ? null : Math.max(0, Math.min(1, progress));
      const fill = p ?? (status === 'done' ? 1 : 0);
      const corner = status === 'done' || status === 'failed' || status === 'skipped' || status === 'critical' || status === 'warning' || status === 'note';
      return (
        <span
          ref={ref}
          className={clsx(styles.root, styles.outline, className)}
          data-status={status}
          data-appearance="outline"
          data-progress={p != null && status !== 'done' && status !== 'pending' ? '' : undefined}
          {...rest}
        >
          {children}
          <svg className={styles.outlineSvg} viewBox={`0 0 ${side} ${side}`} aria-hidden="true" focusable="false">
            <path className={styles.outlineTrack} d={roundedRectPath(0.75, 0.75, side - 1.5, side - 1.5, tileRadius + GAP)} pathLength={100} />
            <path
              className={styles.outlineFill}
              d={roundedRectPath(0.75, 0.75, side - 1.5, side - 1.5, tileRadius + GAP)}
              pathLength={100}
              strokeDashoffset={100 - fill * 100}
            />
          </svg>
          {corner && (
            <span className={clsx(styles.root, styles.badge, styles.corner)} data-status={status} data-si="corner">
              <Glyph status={status} badge />
            </span>
          )}
          <span className={styles.dot} data-si="dot" aria-hidden="true" />
          {label && <span className={styles.srOnly}>{label}</span>}
        </span>
      );
    }
    return (
      <span
        ref={ref}
        className={clsx(styles.root, appearance === 'badge' && styles.badge, className)}
        data-status={status}
        data-appearance={appearance}
        role="img"
        aria-label={word}
        {...rest}
      >
        <Glyph status={status} badge={appearance === 'badge'} />
      </span>
    );
  },
);
StatusIcon.displayName = 'StatusIcon';
