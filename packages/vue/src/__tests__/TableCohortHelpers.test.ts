import { describe, expect, it } from 'vitest';
import {
  tableCohortAverage,
  tableCohortBest,
  tableCohortDelta,
  tableCohortDeltaStep,
  tableCohortPath,
  tableCohortPeople,
  tableCohortSigned,
  tableCohortStep,
  tableCohortTipPlace,
} from '@orvain/utils';

describe('cohort helpers', () => {
  const list = [{ size: 100, kept: [100, 60] }, { size: 300, kept: [100, 40] }, { size: 50, kept: [100] }];
  it('steps a share onto the six-step ramp', () => {
    expect([39, 40, 44, 45, 55, 59, 60, 100].map((v) => tableCohortStep(v))).toEqual([0, 1, 1, 2, 4, 4, 5, 5]);
  });
  it('averages by cohort size over the cohorts that reached the month', () => {
    expect(tableCohortAverage(list, 1)).toBe(45);
    expect(tableCohortAverage(list, 2)).toBeNull();
    expect(tableCohortPeople(1240, 64)).toBe(794);
  });
  it('words a distance in points and finds the best of a month', () => {
    expect(tableCohortDelta(64, 58.4)).toBe(6);
    expect([-6, -4, -3, -2, -1, 0, 1, 2, 3, 4].map(tableCohortDeltaStep)).toEqual([0, 0, 1, 1, 2, 2, 2, 3, 3, 4]);
    expect([4, 0, -2].map(tableCohortSigned)).toEqual(['+4', '0', '−2']);
    expect(tableCohortBest(list, 1, 60)).toBe(true);
    expect(tableCohortBest(list, 1, 40)).toBe(false);
    expect(tableCohortBest(list, 2, 100)).toBe(false);
  });
  it('draws a path through the points that exist and places a tip inside its host', () => {
    expect(tableCohortPath([10, 20, 30], [1, undefined, 3], (v) => v * 10)).toBe('M10.0,10.0 L30.0,30.0');
    expect(tableCohortTipPlace(5, 80, 300)).toEqual({ left: 4, caret: 10 });
    expect(tableCohortTipPlace(150, 80, 300)).toEqual({ left: 110, caret: 40 });
  });
});
