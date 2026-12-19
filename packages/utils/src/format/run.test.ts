import { describe, expect, it } from 'vitest';
import { formatRunCount, formatRunMoney, formatRunTime, formatTokens } from './run';
import { axisTicks } from '../agent';

describe('run figures', () => {
  it('writes money in English', () => {
    expect(formatRunMoney(0.151, { locale: 'en' })).toBe('$0.151');
    expect(formatRunMoney(3.672, { locale: 'en' })).toBe('$3.67');
    expect(formatRunMoney(0.05, { locale: 'en', digits: 2 })).toBe('$0.05');
    expect(formatRunMoney(0, { locale: 'en', digits: 0 })).toBe('$0');
  });
  it('never writes a negative zero', () => {
    expect(formatRunMoney(-0, { locale: 'en', digits: 0 })).toBe('$0');
    expect(axisTicks(0, 0.2, 0.05).map(String)).toEqual(['0', '0.05', '0.1', '0.15', '0.2']);
  });
  it('writes money in Arabic digits', () => {
    expect(formatRunMoney(0.151, { locale: 'ar-EG' })).toMatch(/[٠-٩]/);
  });
  it('writes the narrow symbol and the locale digits', () => {
    expect(formatRunMoney(0.151, { locale: 'en-AU' })).toBe('$0.151');
    expect(formatRunCount(14, { locale: 'en' })).toBe('14');
    expect(formatRunCount(14, { locale: 'ar-EG' })).toBe('١٤');
    expect(formatRunCount(-0, { locale: 'en' })).toBe('0');
  });
  it('writes time and tokens', () => {
    expect(formatRunTime(2.64, { locale: 'en' })).toBe('2.6s');
    expect(formatRunTime(2.64, { locale: 'ar-EG' })).toMatch(/[٠-٩]/);
    expect(formatTokens(640, { locale: 'en' })).toBe('640');
    expect(formatTokens(2600, { locale: 'en' })).toBe('2.6k');
    expect(formatTokens(2600, { locale: 'ar-EG' })).toMatch(/[٠-٩]/);
  });
});
