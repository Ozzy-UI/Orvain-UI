import { describe, expect, it } from 'vitest';
import { skeletonLength, skeletonLines, skeletonRadius } from './skeleton';

describe('skeleton helpers', () => {
  it('turn px numbers and CSS lengths into CSS values', () => {
    expect(skeletonLength(40)).toBe('40px');
    expect(skeletonLength('62%')).toBe('62%');
    expect(skeletonLength(undefined)).toBeUndefined();
    expect(skeletonLength('')).toBeUndefined();
  });
  it('scale a px radius with the corner scale and keep a string radius', () => {
    expect(skeletonRadius(5)).toBe('calc(5px * var(--orvain-corner-scale, 1))');
    expect(skeletonRadius('50%')).toBe('50%');
    expect(skeletonRadius(undefined)).toBeUndefined();
  });
  it('count at least one whole line', () => {
    expect(skeletonLines(3)).toBe(3);
    expect(skeletonLines(2.7)).toBe(2);
    expect(skeletonLines(0)).toBe(1);
    expect(skeletonLines(Number.NaN)).toBe(1);
    expect(skeletonLines(undefined)).toBe(1);
  });
});
