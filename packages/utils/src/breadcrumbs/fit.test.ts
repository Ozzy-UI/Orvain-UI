import { describe, expect, it } from 'vitest';
import { bcFitFold, bcFoldedIndices } from './index';

// widths include each crumb's separator: Home, A, B, C, the current page.
const MORE = 40;

describe('bcFitFold', () => {
  it('folds nothing when every crumb fits', () => {
    expect(bcFitFold([60, 80, 80, 80, 100], MORE, 400)).toBe(0);
    expect(bcFitFold([60, 100], MORE, 10)).toBe(0);
  });

  it('folds the oldest crumbs until the rest fit, keeping the root and the current page', () => {
    // 60 + 40 + 100 = 200; each kept crumb adds 80: room for two more at 360, so two fold of four
    expect(bcFitFold([60, 80, 80, 80, 80, 100], MORE, 360)).toBe(2);
    // room for none: every middle crumb folds (four)
    expect(bcFitFold([60, 80, 80, 80, 80, 100], MORE, 210)).toBe(4);
  });

  it('never folds exactly one crumb: it folds two when the trail is long enough', () => {
    // 60 + 40 + 100 + 80 = 280 fits in 290, so only the first crumb after the root would fold;
    // a single "…" saves almost nothing, so two fold (the trail does not fit whole: 320)
    expect(bcFitFold([60, 80, 80, 100], MORE, 290)).toBe(2);
    expect(bcFitFold([60, 80, 80, 80, 80, 100], MORE, 439)).toBe(2);
  });

  it('shows a single middle crumb instead of folding it', () => {
    // three crumbs: the only middle one cannot fold alone
    expect(bcFitFold([60, 80, 100], MORE, 200)).toBe(0);
  });

  it('shows the crumb when it fits with the current page at its minimum', () => {
    // one crumb would fold; everything fits when the current page shrinks to 60 (60 + 160 + 60 = 280)
    expect(bcFitFold([60, 80, 80, 100], MORE, 290, 60)).toBe(0);
  });

  it('reserves a minimum width for the current page before keeping more crumbs', () => {
    const widths = [60, 80, 80, 80, 40]; // a short current page
    // without a reserve the crumb before it stays: 60 + 40 + 40 + 80 = 220 fits in 230
    expect(bcFitFold(widths, MORE, 230)).toBe(2);
    // the page keeps at least 100 (12 characters and its chrome): 60 + 40 + 100 + 80 = 280 does not fit in 230
    expect(bcFitFold(widths, MORE, 230, 100)).toBe(3);
    // a page wider than the minimum keeps its natural width
    expect(bcFitFold([60, 80, 80, 80, 300], MORE, 450, 100)).toBe(3);
  });
});

describe('bcFoldedIndices', () => {
  it('lists the root, the ellipsis and the kept tail', () => {
    expect(bcFoldedIndices(5, 2)).toEqual([0, -1, 3, 4]);
  });
});
