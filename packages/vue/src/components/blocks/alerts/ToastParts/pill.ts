import { iconAlert, iconCancel01, iconCheck, iconInfo, iconRefresh, type IconDefinition } from '@orvain/icons';
import type { IconTileIntent } from '../../../IconTile/IconTile.vue';

/** The case a pill toast tells: its disc's colour and mark. `busy` has no countdown (a spinner turns in the disc). */
export type PillStatus = 'success' | 'info' | 'warning' | 'error' | 'update' | 'busy';

export const PILL: Record<PillStatus, { intent: IconTileIntent; icon: IconDefinition | null; ring: string }> = {
  success: { intent: 'success', icon: iconCheck, ring: 'var(--orvain-color-success-surface-solid)' },
  info: { intent: 'brand', icon: iconInfo, ring: 'var(--orvain-color-brand-surface-base)' },
  warning: { intent: 'warning', icon: iconAlert, ring: 'var(--orvain-color-warning-surface-hover)' },
  error: { intent: 'error', icon: iconCancel01, ring: 'var(--orvain-color-error-surface-base)' },
  update: { intent: 'brand', icon: iconRefresh, ring: 'var(--orvain-color-brand-surface-base)' },
  busy: { intent: 'brand', icon: null, ring: 'var(--orvain-color-brand-surface-base)' },
};

/** Any string to a pill status: an unknown case reads as info. */
export const pillStatus = (k: string | undefined): PillStatus => (k != null && k in PILL ? (k as PillStatus) : 'info');
