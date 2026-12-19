import { describe, expect, it } from 'vitest';
import { metricMoneyK, metricNumber } from './metricBlocks';
import { stripFigureShown, stripFigures } from './kpiMetricBlocks';
import { metricThousands, rankedBarsView, RANKED_BARS_DEMO } from './metricBlocks';

describe('metric block formatters', () => {
  it('metricNumber groups digits and fixes the decimals', () => {
    expect(metricNumber(12500)).toBe('12,500');
    expect(metricNumber(35.7, 2)).toBe('35.70');
    expect(metricNumber(1642.3)).toBe('1,642');
  });

  it('metricMoneyK writes amounts in thousands, with the direction when signed', () => {
    expect(metricMoneyK(400)).toBe('$400k');
    expect(metricMoneyK(1240)).toBe('$1,240k');
    expect(metricMoneyK(12, true)).toBe('+$12k');
    expect(metricMoneyK(-12, true)).toBe('−$12k');
    expect(metricMoneyK(0, true)).toBe('+$0k');
  });

  it('stripFigureShown keeps the currency and the figure decimals', () => {
    const [revenue, , average] = stripFigures('today');
    expect(stripFigureShown(revenue!, revenue!.now)).toBe('$1,642');
    expect(stripFigureShown(average!, average!.now)).toBe('$35.70');
  });
});

describe('metric block formatters, card blocks', () => {
  it('metricThousands: an amount counted in thousands, to the given decimals', () => {
    expect(metricThousands(12.34)).toBe('$12.3k');
    expect(metricThousands(311.6, 0)).toBe('$312k');
    expect(metricThousands(5, 2)).toBe('$5.00k');
  });

  it('rankedBarsView: the per-person figure divides by the people in the period data', () => {
    const p = RANKED_BARS_DEMO[0]!;
    const v = rankedBarsView(p, [true, true]);
    expect(p.people).toBe(14);
    expect(v.perPerson).toBeCloseTo(v.total / 14);
    expect(rankedBarsView({ ...p, people: 7 }, [true, true]).perPerson).toBeCloseTo(v.total / 7);
  });
});
