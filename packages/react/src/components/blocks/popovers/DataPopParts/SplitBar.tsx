import type { CSSProperties } from 'react';
import type { DataPopDay } from '@orvain/utils';
import { LegendMarker } from '../../../LegendMarker';
import { styles } from './styles';

/** A thin bar split by device, in the chart's series colours. Internal to the Data popover blocks. */
export interface SplitBarProps {
  day: DataPopDay;
}

export function SplitBar({ day }: SplitBarProps) {
  return (
    <span className={styles.split} aria-hidden="true">
      {day.values.map((v, j) => (
        <i key={j} className={styles[`d${j}` as 'd0']} style={{ '--dp-v': v || 0.0001 } as CSSProperties} />
      ))}
    </span>
  );
}

/** The swatch of a series: the base Legend Marker (flat square) in the series colour. */
export function SeriesDot({ index }: { index: number }) {
  return <LegendMarker type="flat-square" color="var(--dp-dot)" className={styles[`d${index}` as 'd0']} />;
}
