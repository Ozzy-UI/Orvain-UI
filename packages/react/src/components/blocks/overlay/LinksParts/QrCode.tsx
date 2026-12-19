import { useMemo } from 'react';
import { qrEncode, qrPath } from '@orvain/utils';
import { styles } from './styles';

export interface QrCodeProps {
  /** What the code opens. */
  value: string;
  label: string;
}

/** The finder pattern at a corner, drawn rounded, in the same dark as the modules. */
const finder = (x: number, y: number) => (
  <g key={`${x}-${y}`}>
    <rect x={x} y={y} width="7" height="7" rx="1.6" />
    <rect x={x + 1} y={y + 1} width="5" height="5" rx="1" className={styles.qrHole} />
    <rect x={x + 2} y={y + 2} width="3" height="3" rx="0.7" />
  </g>
);

/**
 * A real QR code drawn as one SVG path (the encoder lives in @orvain/utils), on
 * its own white tile so it still scans in dark mode. The corners are drawn
 * rounded; the rest are the data modules.
 */
export function QrCode({ value, label }: QrCodeProps) {
  const code = useMemo(() => qrEncode(value, 'M'), [value]);
  const d = useMemo(() => qrPath(code, { skipFinders: true }), [code]);
  const n = code.size;
  return (
    <div className={styles.qr}>
      <svg viewBox={`-2 -2 ${n + 4} ${n + 4}`} role="img" aria-label={label} shapeRendering="crispEdges">
        <rect x="-2" y="-2" width={n + 4} height={n + 4} className={styles.qrGround} />
        <path d={d} />
        {finder(0, 0)}
        {finder(n - 7, 0)}
        {finder(0, n - 7)}
      </svg>
    </div>
  );
}
