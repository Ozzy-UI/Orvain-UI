import { describe, expect, it } from 'vitest';
import { motionEaseFn } from './motionTween';

describe('motionEaseFn', () => {
  it('runs the standard token curve from 0 to 1 and eases out', () => {
    const ease = motionEaseFn(null);
    expect(ease(0)).toBeCloseTo(0, 3);
    expect(ease(1)).toBeCloseTo(1, 3);
    // the standard curve (.22,1,.36,1) is far along at the halfway mark
    expect(ease(0.5)).toBeGreaterThan(0.85);
  });
  it('clamps outside 0..1', () => {
    const ease = motionEaseFn(null);
    expect(ease(-1)).toBeCloseTo(0, 3);
    expect(ease(2)).toBeCloseTo(1, 3);
  });
});
