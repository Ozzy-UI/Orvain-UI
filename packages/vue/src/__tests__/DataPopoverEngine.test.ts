import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  createDataPopHover,
  createTranslator,
  DATA_POP_DEVICES,
  dataPopCaret,
  dataPopDayKey,
  dataPopDays,
  dataPopDelta,
  dataPopLabels,
  dataPopPercent,
  dataPopRowKey,
  dataPopSubs,
  dataPopTotal,
  enDataPopoverData,
} from '@orvain/utils';
import { dataPopoverEngine as c } from '../../../../tests/cases/DataPopoverBlocks';

describe(c.name, () => {
  it(c.days, () => {
    const days = dataPopDays();
    expect(days).toHaveLength(14);
    expect(days[0]).toMatchObject({ day: 4, weekday: 3 });
    expect(days[13]).toMatchObject({ day: 17, weekday: 2, values: [49, 1, 5] });
    expect(dataPopTotal(days[13]!)).toBe(55);
    expect(dataPopPercent(49, 55)).toBe('89%');
    expect(dataPopPercent(0, 0)).toBe('0%');
    expect(dataPopDays(true)[13]!.values).toEqual([49000, 1000, 5000]);
  });

  it(c.delta, () => {
    const day = { ...dataPopDays()[13]!, values: [50, 10], prev: [100, 8] };
    expect(dataPopDelta(day, 0)).toEqual({ pct: -50, up: false, text: '−50%' });
    expect(dataPopDelta(day, 1)).toEqual({ pct: 25, up: true, text: '+25%' });
    expect(dataPopDelta({ ...day, prev: [0, 0] }, 0).text).toBe('+0%');
  });

  it(c.subs, () => {
    for (const device of DATA_POP_DEVICES) {
      expect(device.sub.reduce((sum, [, share]) => sum + share, 0)).toBeCloseTo(1);
    }
    const mobile = dataPopSubs(DATA_POP_DEVICES[0]!, 49);
    expect(mobile.map((s) => s.name)).toEqual(['iOS', 'Android']);
    expect(mobile.reduce((sum, s) => sum + s.value, 0)).toBe(49);
  });

  it(c.dayKey, () => {
    expect(dataPopDayKey(5, 14, 'ArrowRight')).toBe(6);
    expect(dataPopDayKey(5, 14, 'ArrowLeft')).toBe(4);
    expect(dataPopDayKey(13, 14, 'ArrowRight')).toBe(13);
    expect(dataPopDayKey(0, 14, 'ArrowLeft')).toBe(0);
    expect(dataPopDayKey(5, 14, 'Home')).toBe(0);
    expect(dataPopDayKey(5, 14, 'End')).toBe(13);
    expect(dataPopDayKey(5, 14, 'x')).toBeNull();
  });

  it(c.rowKey, () => {
    expect(dataPopRowKey(2, 3, 'ArrowDown')).toEqual({ kind: 'focus', index: 0 });
    expect(dataPopRowKey(0, 3, 'ArrowUp')).toEqual({ kind: 'focus', index: 2 });
    expect(dataPopRowKey(1, 3, 'ArrowRight')).toEqual({ kind: 'drill', index: 1 });
    expect(dataPopRowKey(-1, 3, 'ArrowDown')).toBeNull();
    expect(dataPopRowKey(1, 3, 'a')).toBeNull();
  });

  it(c.caret, () => {
    expect(dataPopCaret(100, 288)).toBe(100);
    expect(dataPopCaret(10, 288)).toBeNull();
    expect(dataPopCaret(280, 288)).toBeNull();
    expect(dataPopCaret(null, 288)).toBeNull();
    expect(dataPopCaret(100, 0)).toBeNull();
  });

  it(c.labels, () => {
    const t = createTranslator(undefined, enDataPopoverData);
    expect(dataPopLabels(t, dataPopDays()[13]!)).toEqual({ long: 'Tuesday 17 February', short: 'Tue 17 Feb' });
    expect(dataPopLabels(t, dataPopDays()[10]!).short).toBe('Sat 14 Feb');
  });
});

describe(`${c.name}: hover timing`, () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it(c.hover, () => {
    let time = 0;
    const state = { open: false, pinned: false, held: false };
    const open = vi.fn((i: number) => {
      state.open = true;
      hover.touch();
      return i;
    });
    const close = vi.fn(() => {
      state.open = false;
      hover.touch();
    });
    const hover = createDataPopHover({ isOpen: () => state.open, isPinned: () => state.pinned, isHeld: () => state.held, open, close, now: () => time });

    hover.enter(3);
    vi.advanceTimersByTime(300);
    expect(open).not.toHaveBeenCalled();
    vi.advanceTimersByTime(30);
    expect(open).toHaveBeenCalledWith(3);

    // open: moving to another day is at once
    hover.enter(4);
    expect(open).toHaveBeenLastCalledWith(4);

    // leaving closes after a moment, unless the pointer is on the card
    hover.leave();
    state.held = true;
    vi.advanceTimersByTime(300);
    expect(close).not.toHaveBeenCalled();
    state.held = false;
    hover.leave();
    vi.advanceTimersByTime(250);
    expect(close).toHaveBeenCalledTimes(1);

    // just closed: warm, the next one opens at once
    time = 100;
    hover.enter(6);
    expect(open).toHaveBeenLastCalledWith(6);
    state.open = false;
    time = 2000;
    hover.enter(7);
    expect(open).toHaveBeenLastCalledWith(6);

    // pinned: the pointer changes nothing
    vi.advanceTimersByTime(400);
    state.pinned = true;
    hover.enter(9);
    hover.leave();
    vi.advanceTimersByTime(1000);
    expect(open).toHaveBeenLastCalledWith(7);
    expect(close).toHaveBeenCalledTimes(1);
  });
});
