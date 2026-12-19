import type { CSSProperties } from 'react';
import { iconAlert, iconCancel01, iconCheck, iconInfo, iconRefresh, type IconDefinition } from '@orvain/icons';
import { ProgressRing } from '../../../ProgressRing';
import { IconTile, type IconTileIntent } from '../../../IconTile';
import { SpinnerInline } from '../../../Spinner/SpinnerInline';

/** The case a pill toast tells: its disc's colour and mark. `busy` has no countdown (a spinner turns in the disc). */
export type PillStatus = 'success' | 'info' | 'warning' | 'error' | 'update' | 'busy';

const PILL: Record<PillStatus, { intent: IconTileIntent; icon: IconDefinition | null; ring: string }> = {
  success: { intent: 'success', icon: iconCheck, ring: 'var(--orvain-color-success-surface-solid)' },
  info: { intent: 'brand', icon: iconInfo, ring: 'var(--orvain-color-brand-surface-base)' },
  warning: { intent: 'warning', icon: iconAlert, ring: 'var(--orvain-color-warning-surface-hover)' },
  error: { intent: 'error', icon: iconCancel01, ring: 'var(--orvain-color-error-surface-base)' },
  update: { intent: 'brand', icon: iconRefresh, ring: 'var(--orvain-color-brand-surface-base)' },
  busy: { intent: 'brand', icon: null, ring: 'var(--orvain-color-brand-surface-base)' },
};

/** Any string to a pill status: an unknown case reads as info. */
export const pillStatus = (k: string | undefined): PillStatus => (k != null && k in PILL ? (k as PillStatus) : 'info');

export interface CountdownRingProps {
  /** The pill toasts: a solid disc in the case's colour, its mark inside, the ring running round it (32px box, radius 15). */
  status?: PillStatus | undefined;
  /** Box in px when there is no status: the alert's × ring draws 32 (radius 15). */
  size?: number;
  radius?: number;
  className?: string | undefined;
}

/** The countdown ring: a full Progress Ring a block runs down through `--c` / `--p` / `--f`; with a status, the case's disc sits inside. */
export function CountdownRing({ status, size = 32, radius = 15, className }: CountdownRingProps) {
  if (!status) return <ProgressRing className={className} value={1} max={1} size={size} radius={radius} />;
  const p = PILL[status];
  return (
    <>
      {status === 'busy' ? null : (
        <ProgressRing className={className} value={1} max={1} size={32} radius={15} style={{ '--c': p.ring } as CSSProperties} />
      )}
      {p.icon ? (
        <IconTile appearance="solid" intent={p.intent} size={24} iconSize={16} icon={p.icon} />
      ) : (
        <IconTile appearance="solid" intent={p.intent} size={24}>
          <SpinnerInline type="line" size={14} aria-hidden="true" />
        </IconTile>
      )}
    </>
  );
}
