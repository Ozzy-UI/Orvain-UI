import { forwardRef, type ButtonHTMLAttributes, type CSSProperties } from 'react';
import { clsx } from 'clsx';
import { enGeneralAgent } from '@orvain/utils';
import { useMessages } from '../../internal/useMessages';
import { Avatar } from '../Avatar';
import type { PersonaId } from '../Avatar/personas';
import { AvatarStatusBadge } from '../AvatarStatusBadge';
import styles from '@orvain/styles/components/BranchRail/BranchRailGate.module.css';

/** The tick on a signed face, drawn in the status badge's 32px frame. */
const SIGNED_TICK = 'M12.5 16.6 L15.125 19 L19.5 13';

/** `ahead`: the run hasn't got there. `waiting`: waits on someone else.
 *  `yours`: waits on you (amber). `auto`: goes ahead on its own unless stopped.
 *  `changes`: changes were asked for. `open`: passed, the posts part.
 *  `rejected`: stopped the run. `stopped`: stopped before it went ahead. */
export type BranchRailGateStatus = 'ahead' | 'waiting' | 'yours' | 'auto' | 'changes' | 'open' | 'rejected' | 'stopped';

/** A face above the gate. */
export interface BranchRailGateSigner {
  key: string;
  name: string;
  src?: string;
  initials?: string;
  persona?: PersonaId;
  /** Signed: a green check on the face. */
  signed?: boolean;
}

export interface BranchRailGateProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** The gate's `data-rail-node` id on the BranchRail. */
  node: string;
  /** Under the gate ("Prices"). */
  label: string;
  /** A short status under the label ("1 of 2", "Cara", "0:40", "9:25"). */
  meta?: string;
  status?: BranchRailGateStatus;
  /** The signers' faces above the posts. */
  signers?: BranchRailGateSigner[];
  /** The gate open in the list below: a soft plate behind it. */
  selected?: boolean;
  /** The run is at this gate. */
  current?: boolean;
}

/**
 * BranchRailGate — a gate on a BranchRail run line (code only): two posts
 * across the line, the signers' faces above, a short status below. Amber with
 * a soft wash when it waits on you, grey when it waits on someone else, faint
 * when the run hasn't got there; when it opens the posts part and the line
 * runs through. Click it to open that gate.
 */
export const BranchRailGate = forwardRef<HTMLButtonElement, BranchRailGateProps>(
  ({ node, label, meta, status = 'ahead', signers, selected, current, className, style, ...rest }, ref) => {
    const t = useMessages(enGeneralAgent);
    return (
      <button
        ref={ref}
        type="button"
        className={clsx(styles.root, className)}
        data-status={status}
        data-selected={selected || undefined}
        data-current={current || undefined}
        aria-pressed={selected ?? undefined}
        style={style as CSSProperties}
        {...rest}
      >
        <span className={styles.plate} aria-hidden="true" />
        <span className={styles.faces}>
          {signers?.map((s) => (
            <span key={s.key} className={styles.face} data-signed={s.signed || undefined}>
              <Avatar
                size={24}
                variant={s.src || s.persona ? 'imageWithBg' : 'text'}
                name={s.name}
                alt={s.name}
                {...(s.src ? { src: s.src } : {})}
                {...(s.persona ? { persona: s.persona } : {})}
                {...(s.initials ? { initials: s.initials } : {})}
              />
              {s.signed && (
                <AvatarStatusBadge
                  type="rating"
                  className={styles.check}
                  aria-label={t('general.agent.signedCheck')}
                  swapIcon={<path d={SIGNED_TICK} fill="none" stroke="var(--orvain-color-content-on-dark)" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />}
                />
              )}
            </span>
          ))}
        </span>
        <span className={styles.posts} data-rail-node={node}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect data-post="1" x="7" y="4" width="2.4" height="16" rx="1.2" />
            <rect data-post="2" x="14.6" y="4" width="2.4" height="16" rx="1.2" />
            <path d="M9.4 12h5.2" />
          </svg>
        </span>
        <span className={styles.label}>{label}</span>
        <span className={styles.meta}>{meta}</span>
      </button>
    );
  },
);
BranchRailGate.displayName = 'BranchRailGate';
