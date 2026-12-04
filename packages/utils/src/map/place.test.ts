import { describe, expect, it } from 'vitest';
import { mapCalloutPlacement, mapThinLabels } from './place';

describe('callout placement', () => {
  it('prefers above the marker when there is room', () => {
    expect(mapCalloutPlacement([200, 200], 100, 40, 400, 400)).toEqual({ x: 150, y: 144, side: 'above' });
  });

  it('goes below near the top and stays inside the map', () => {
    const p = mapCalloutPlacement([200, 20], 100, 40, 400, 400);
    expect(p.side).toBe('below');
    expect(p.y).toBe(36);
    const edge = mapCalloutPlacement([395, 200], 100, 40, 400, 400);
    expect(edge.x).toBeLessThanOrEqual(400 - 100 - 10);
    expect(edge.x).toBeGreaterThanOrEqual(10);
  });

  it('moves off points to avoid and out of blocked rectangles', () => {
    expect(mapCalloutPlacement([200, 200], 100, 40, 400, 400, { avoid: [[200, 160]] }).side).toBe('below');
    expect(mapCalloutPlacement([200, 200], 100, 40, 400, 400, { block: [[0, 0, 400, 200]] }).side).toBe('below');
    expect(mapCalloutPlacement([200, 200], 40, 20, 400, 400, { block: [[170, 0, 230, 188], [170, 212, 230, 400]] }).side).toBe('right');
  });

  it('honours the gap and the sides allowed', () => {
    expect(mapCalloutPlacement([200, 200], 100, 40, 400, 400, { sides: ['left'], gap: 4 })).toEqual({ x: 96, y: 180, side: 'left' });
    expect(mapCalloutPlacement([200, 200], 100, 40, 400, 400, { sides: ['right'] })).toEqual({ x: 216, y: 180, side: 'right' });
  });
});

describe('label thinning', () => {
  it('keeps labels in order, dropping those that overlap one already kept', () => {
    const kept = mapThinLabels([
      { key: 'a', box: [0, 0, 10, 10] },
      { key: 'b', box: [5, 5, 15, 15] },
      { key: 'c', box: [20, 0, 30, 10] },
      { key: 'd', box: [11, 0, 19, 10] },
    ]);
    expect([...kept]).toEqual(['a', 'c', 'd']);
  });

  it('widens boxes by the padding and handles no labels', () => {
    const items = [
      { key: 1, box: [0, 0, 10, 10] as [number, number, number, number] },
      { key: 2, box: [12, 0, 20, 10] as [number, number, number, number] },
    ];
    expect([...mapThinLabels(items)]).toEqual([1, 2]);
    expect([...mapThinLabels(items, 2)]).toEqual([1]);
    expect(mapThinLabels([]).size).toBe(0);
  });
});
