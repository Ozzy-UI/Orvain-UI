import { describe, expect, it } from 'vitest';
import type { ComboOption } from './index';
import { comboIsRegion, comboRegionRemove, comboRegionState, comboRegionToggle, comboRegionTokens, comboRegions } from './regions';

const c = (value: string, end: string): ComboOption => ({ value, label: value.toUpperCase(), end });
const options = [c('fr', 'Europe'), c('de', 'Europe'), c('it', 'Europe'), c('us', 'Americas'), c('ca', 'Americas'), c('jp', 'Asia-Pacific'), c('au', 'Asia-Pacific')];
const regions = comboRegions(options);
const [europe, americas] = [regions[0]!, regions[1]!];

describe('combobox regions', () => {
  it('groups countries by their region in first-seen order', () => {
    expect(regions.map((r) => r.label)).toEqual(['Europe', 'Americas', 'Asia-Pacific']);
    expect(europe.members).toEqual(['fr', 'de', 'it']);
    expect(comboIsRegion(europe.value)).toBe(true);
    expect(comboIsRegion('fr')).toBe(false);
  });

  it('counts a region as none, some or all', () => {
    expect(comboRegionState(europe, [])).toEqual({ count: 0, total: 3, state: 'off' });
    expect(comboRegionState(europe, ['fr', 'us'])).toEqual({ count: 1, total: 3, state: 'part' });
    expect(comboRegionState(europe, ['fr', 'de', 'it'])).toEqual({ count: 3, total: 3, state: 'on' });
  });

  it('ticks the rest of a region, or clears it when it is full', () => {
    expect(comboRegionToggle(europe, ['de', 'us'])).toEqual(['de', 'us', 'fr', 'it']);
    expect(comboRegionToggle(europe, ['fr', 'de', 'it', 'us'])).toEqual(['us']);
  });

  it('folds a full region into one token and keeps the other picks as they are', () => {
    expect(comboRegionTokens(regions, ['jp', 'fr', 'de', 'it', 'ca'])).toEqual([europe.value, 'jp', 'ca']);
    expect(comboRegionTokens(regions, ['fr', 'de'])).toEqual(['fr', 'de']);
  });

  it('removes a region token with all of its countries, a country on its own', () => {
    expect(comboRegionRemove(regions, ['fr', 'de', 'it', 'us'], europe.value)).toEqual(['us']);
    expect(comboRegionRemove(regions, ['us', 'ca'], 'ca')).toEqual(['us']);
    expect(comboRegionRemove(regions, ['us', 'ca'], americas.value)).toEqual([]);
  });
});
