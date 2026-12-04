import { describe, expect, it } from 'vitest';
import {
  audienceReach,
  audienceSegments,
  comboBackspace,
  comboFirstEnabled,
  comboFoldCount,
  comboGroups,
  comboMatchRuns,
  comboNextIndex,
} from './index';

describe('combobox model', () => {
  it('marks the typed run, case-insensitively', () => {
    expect(comboMatchRuns('Family in law', 'IN')).toEqual([
      { text: 'Family ', hit: false },
      { text: 'in', hit: true },
      { text: ' law', hit: false },
    ]);
    expect(comboMatchRuns('Donor', '')).toEqual([{ text: 'Donor', hit: false }]);
    expect(comboMatchRuns('Fig, figure', 'fig')).toEqual([
      { text: 'Fig', hit: true },
      { text: ', figure', hit: false },
    ]);
  });

  it('marks every occurrence with `all`', () => {
    expect(comboMatchRuns('Fig, figure', 'FIG', true)).toEqual([
      { text: 'Fig', hit: true },
      { text: ', ', hit: false },
      { text: 'fig', hit: true },
      { text: 'ure', hit: false },
    ]);
    expect(comboMatchRuns('Donor', 'x', true)).toEqual([{ text: 'Donor', hit: false }]);
  });

  it('moves over disabled rows and stops at the ends', () => {
    const d = [false, true, false, false];
    expect(comboNextIndex(d, -1, 1)).toBe(0);
    expect(comboNextIndex(d, 0, 1)).toBe(2);
    expect(comboNextIndex(d, 3, 1)).toBe(3);
    expect(comboNextIndex(d, -1, -1)).toBe(3);
    expect(comboNextIndex(d, 3, -1, 6)).toBe(0);
    expect(comboFirstEnabled([true, false])).toBe(1);
  });

  it('marks, then removes, the last token on Backspace in an empty field', () => {
    expect(comboBackspace(['a', 'b'], null, true)).toEqual({ type: 'mark', value: 'b' });
    expect(comboBackspace(['a', 'b'], 'b', true)).toEqual({ type: 'remove', value: 'b' });
    expect(comboBackspace(['a', 'b'], null, false)).toEqual({ type: 'none' });
  });

  it('folds the tokens that do not fit', () => {
    expect(comboFoldCount([60, 60, 60], 400, 30)).toBe(3);
    expect(comboFoldCount([100, 100, 100], 260, 30)).toBe(2);
    expect(comboFoldCount([500], 200, 30)).toBe(1);
  });

  it('reaches fewer contacts for "all" than for "any", and none without tags', () => {
    const sizes = [31200, 8400];
    const any = audienceReach({ total: 48230, sizes, any: true, countries: 0 });
    const all = audienceReach({ total: 48230, sizes, any: false, countries: 0 });
    expect(any).toBeGreaterThan(all);
    expect(audienceReach({ total: 48230, sizes: [], any: true, countries: 2 })).toBe(0);
    expect(audienceSegments(0, 100, 32)).toBe(0);
    expect(audienceSegments(1, 48230, 32)).toBe(1);
  });

  it('groups in first-seen order', () => {
    expect(comboGroups([{ group: 'A' }, { group: 'A' }, { group: 'B' }]).map((g) => [g.group, g.items.length])).toEqual([
      ['A', 2],
      ['B', 1],
    ]);
  });
});
