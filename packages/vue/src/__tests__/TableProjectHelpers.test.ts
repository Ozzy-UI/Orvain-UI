import { describe, expect, it } from 'vitest';
import {
  tableDayNumber,
  tableDaysUntil,
  tableDueLine,
  tableDueSoon,
  tableFormatDate,
  tableLaneBar,
  tableLaneMonths,
  tableLanePos,
  tableLaneRange,
  tablePercent,
  tableShortDate,
} from '@orvain/utils';

describe('project table helpers', () => {
  it('counts days in UTC across a daylight-saving change', () => {
    expect(tableDayNumber('2026-03-30') - tableDayNumber('2026-03-28')).toBe(2);
    expect(tableDaysUntil('2026-11-20', '2026-11-07')).toBe(13);
    expect(tableDaysUntil('2026-11-01', '2026-11-07')).toBe(-6);
  });

  it('words the line under a deadline', () => {
    expect(tableDueLine('2026-11-20', '2026-11-07')).toBe('In 13 days');
    expect(tableDueLine('2026-11-08', '2026-11-07')).toBe('In 1 day');
    expect(tableDueLine('2026-11-07', '2026-11-07')).toBe('Today');
    expect(tableDueLine('2026-11-04', '2026-11-07')).toBe('3 days ago');
    expect(tableDueLine('2026-10-30', '2026-11-07', true)).toBe('Shipped');
    expect(tableDueSoon('2026-11-12', '2026-11-07')).toBe(true);
    expect(tableDueSoon('2026-11-20', '2026-11-07')).toBe(false);
  });

  it('formats dates and percentages', () => {
    expect(tableFormatDate('2026-11-20')).toBe('20 Nov 2026');
    expect(tableShortDate('2026-09-01')).toBe('1 Sep');
    expect(tablePercent(4, 5)).toBe(80);
    expect(tablePercent(0, 0)).toBe(0);
    expect(tablePercent(9, 5)).toBe(100);
  });

  it('draws a lane around today and clamps the bars to it', () => {
    expect(tableLaneRange('2026-11-07', 'half')).toEqual({ from: '2026-09-01', to: '2027-02-01' });
    expect(tableLaneRange('2026-11-07', 'quarter')).toEqual({ from: '2026-10-01', to: '2027-01-01' });
    expect(tableLaneMonths('2026-09-01', '2027-02-01')).toHaveLength(6);
    expect(tableLanePos('2026-09-01', '2026-09-01', '2027-02-01')).toBe(0);
    const bar = tableLaneBar('2026-08-24', '2027-03-01', '2026-09-01', '2027-02-01');
    expect(bar).toMatchObject({ left: 0, clipStart: true, clipEnd: true });
    expect(bar.width).toBe(100);
    expect(tableLaneBar('2026-10-01', '2026-10-01', '2026-09-01', '2027-02-01').width).toBe(1.5);
  });
});
