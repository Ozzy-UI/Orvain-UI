import { describe, expect, it } from 'vitest';
import { metricFixed, metricSeconds, metricSignedSeconds } from './metricFormat';

describe('metric number text', () => {
  it('keeps the decimals of a figure', () => {
    expect(metricFixed(2)).toBe('2.0');
    expect(metricFixed(1.84, 2)).toBe('1.84');
  });
  it('sets seconds with one decimal', () => {
    expect(metricSeconds(1.8)).toBe('1.8s');
    expect(metricSeconds(3)).toBe('3.0s');
  });
  it('signs a change in seconds with a true minus', () => {
    expect(metricSignedSeconds(0.3)).toBe('+0.3s');
    expect(metricSignedSeconds(-0.1)).toBe('−0.1s');
  });
});
