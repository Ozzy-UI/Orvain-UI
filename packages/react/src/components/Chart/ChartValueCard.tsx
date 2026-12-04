import { forwardRef } from 'react';
import { clsx } from 'clsx';
import type { ChartTip } from '@orvain/utils';
import { ChartTooltip } from '../ChartTooltip';
import styles from '@orvain/styles/components/Chart/Chart.module.css';

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export interface ChartValueCardProps {
  tip: ChartTip | undefined;
  pos: { left: number; top: number } | null;
}

/** The value card that follows the pointer or the focused mark: a compact ChartTooltip. */
// A hidden card drops its position and goes back to the plot's corner, so it never widens the scroll area.
export const ChartValueCard = forwardRef<HTMLDivElement, ChartValueCardProps>(({ tip, pos }, ref) => (
  <ChartTooltip
    ref={ref}
    variant="compact"
    className={clsx(styles.tip, tip && pos && styles.tipShow)}
    style={tip && pos ? { left: pos.left, top: pos.top } : undefined}
    aria-hidden="true"
    title={tip?.title}
    items={tip?.rows.map((r) => ({ label: r.label, value: r.value, active: r.active, marker: !!r.swatch }))}
    marker={(_, i) => {
      const s = tip?.rows[i]?.swatch;
      const sw = s && !s.startsWith('p:') ? (styles as Record<string, string>)[`f${cap(s)}`] : undefined;
      return (
        <svg className={styles.swatch} width="8" height="8" viewBox="0 0 8 8" aria-hidden="true">
          <circle className={sw} cx="4" cy="4" r="4" />
        </svg>
      );
    }}
  />
));
ChartValueCard.displayName = 'ChartValueCard';
