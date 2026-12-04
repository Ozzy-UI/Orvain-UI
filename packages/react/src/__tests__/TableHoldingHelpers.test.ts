import { describe, expect, it } from 'vitest';
import {
  tableHoldingStats,
  tableLinePath,
  tableMoney,
  tableMorphLine,
  tableNextSortFirst,
  tablePct,
  tableSeries,
  tableSparkline,
} from '@orvain/utils';

describe('holdings helpers', () => {
  it('writes figures with a true minus and a plus on a gain', () => {
    expect(tableMoney(-96.2)).toBe('−$96.20');
    expect(tableMoney(412.3, true)).toBe('+$412.30');
    expect(tableMoney(10104)).toBe('$10,104.00');
    expect(tablePct(2.4)).toBe('+2.4%');
    expect(tablePct(-1.1)).toBe('−1.1%');
    expect(tablePct(0)).toBe('0.0%');
  });

  it('draws the same line for the same seed, from the open to the close', () => {
    const a = tableSeries(84.2, 5.1, 7, 1, 119);
    expect(tableSeries(84.2, 5.1, 7, 1, 119)).toEqual(a);
    expect(a).toHaveLength(7);
    expect(a[6]).toBe(84.2);
    expect(a[0]).toBeCloseTo(84.2 / 1.051, 6);
  });

  it('fits a line in its box and morphs between two lines of different length', () => {
    const s = tableSparkline([1, 3, 2, 5], 88, 28);
    expect(s.xy[0]?.[0]).toBe(2);
    expect(s.xy[3]?.[0]).toBe(86);
    expect(s.d.startsWith('M2.0,')).toBe(true);
    const to = tableSparkline([5, 1, 4, 2, 3, 3, 4], 88, 28).xy;
    expect(tableMorphLine(s.xy, to, 1)).toHaveLength(7);
    expect(tableLinePath(tableMorphLine(s.xy, to, 1))).toBe(tableLinePath(to));
  });

  it('sums the portfolio and its move over a period', () => {
    const rows = [
      { shares: 10, price: 110, change: { d: 10, w: 0, m: 0, y: 0 } },
      { shares: 10, price: 90, change: { d: -10, w: 0, m: 0, y: 0 } },
    ];
    const s = tableHoldingStats(rows, 'd');
    expect(s.total).toBe(2000);
    expect(s.delta).toBeCloseTo(2000 - (1000 + 1000), 6);
    expect(tableHoldingStats(rows, 'w').delta).toBe(0);
  });

  it('starts a new sort key in the direction asked', () => {
    expect(tableNextSortFirst(null, 'v')).toEqual({ key: 'v', dir: 'desc' });
    expect(tableNextSortFirst(null, 't', 'asc')).toEqual({ key: 't', dir: 'asc' });
    expect(tableNextSortFirst({ key: 'v', dir: 'desc' }, 'v')).toEqual({ key: 'v', dir: 'asc' });
  });
});
