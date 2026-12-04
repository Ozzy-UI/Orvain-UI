import { describe, expect, it } from 'vitest';
import { scrollEdges, scrollThumb } from './scroll';

const box = (b: Partial<HTMLElement>) => ({ scrollTop: 0, scrollLeft: 0, clientHeight: 100, clientWidth: 100, scrollHeight: 100, scrollWidth: 100, ...b }) as HTMLElement;

describe('scroll measuring', () => {
  it('flags the edges that have content past them', () => {
    expect(scrollEdges(box({}))).toEqual({ start: false, end: false });
    expect(scrollEdges(box({ scrollHeight: 400 }))).toEqual({ start: false, end: true });
    expect(scrollEdges(box({ scrollHeight: 400, scrollTop: 150 }))).toEqual({ start: true, end: true });
    expect(scrollEdges(box({ scrollHeight: 400, scrollTop: 300 }))).toEqual({ start: true, end: false });
    // horizontal, RTL (negative scrollLeft)
    expect(scrollEdges(box({ scrollWidth: 300, scrollLeft: -50 }), 'horizontal')).toEqual({ start: true, end: true });
  });

  it('sizes the thumb by visible / total and moves it with the scroll', () => {
    expect(scrollThumb(box({}), 80)).toEqual({ size: 80, offset: 0, scrollable: false });
    expect(scrollThumb(box({ scrollHeight: 400 }), 80)).toEqual({ size: 20, offset: 0, scrollable: true });
    expect(scrollThumb(box({ scrollHeight: 400, scrollTop: 300 }), 80)).toEqual({ size: 20, offset: 60, scrollable: true });
    expect(scrollThumb(box({ scrollHeight: 10000, scrollTop: 0 }), 80, { minSize: 16 }).size).toBe(16);
  });
});
