import { describe, expect, it } from 'vitest';
import { metricChange, trendIntent } from './metrics';

describe('trendIntent', () => {
  it('colours up good, down bad, flat neutral', () => {
    expect(trendIntent('up')).toBe('success');
    expect(trendIntent('down')).toBe('error');
    expect(trendIntent('flat')).toBe('neutral');
  });

  it('swaps good and bad when inverted, flat stays neutral', () => {
    expect(trendIntent('up', true)).toBe('error');
    expect(trendIntent('down', true)).toBe('success');
    expect(trendIntent('flat', true)).toBe('neutral');
  });
});

describe('metricChange', () => {
  it('follows trendIntent and the neutral flag', () => {
    expect(metricChange(12.4).intent).toBe('success');
    expect(metricChange(12.4, { invert: true }).intent).toBe('error');
    expect(metricChange(-6, { invert: true }).intent).toBe('success');
    expect(metricChange(0.02).direction).toBe('flat');
    expect(metricChange(8, { neutral: true }).intent).toBe('neutral');
  });
});
