import { describe, expect, it } from 'vitest';
import { inputFormats, resolveInputFormat } from './format';
import { inpCountry, inpCurrencies } from './index';

describe('inputFormats', () => {
  it('groups a card number by brand and cuts it at the brand length', () => {
    expect(inputFormats.card.format('4242424242424242999')).toBe('4242 4242 4242 4242');
    expect(inputFormats.card.format('378282246310005')).toBe('3782 822463 10005');
    expect(inputFormats.card.format('42a4')).toBe('424');
  });

  it('groups a phone number by country and cuts it at the length a number needs', () => {
    const gb = inputFormats.phone(inpCountry('gb'));
    expect(gb.format('7400123456')).toBe('7400 123456');
    expect(gb.format('7400 123456789')).toBe('7400 123456');
    expect(inputFormats.phone(inpCountry('fr')).format('612345678')).toBe('6 12 34 56 78');
  });

  it('formats an amount with the decimals of the currency', () => {
    const usd = inputFormats.currency(inpCurrencies[0]!);
    const jpy = inputFormats.currency(inpCurrencies.find((c) => c.code === 'JPY')!);
    expect(usd.format('1234567.891')).toBe('1,234,567.89');
    expect(jpy.format('1234.5')).toBe('12,345');
  });

  it('treats a bare function as a formatter on letters and digits', () => {
    const r = resolveInputFormat((s) => s.toUpperCase());
    expect(r.format('ab')).toBe('AB');
    expect(r.significant.test('a')).toBe(true);
    expect(r.significant.test(' ')).toBe(false);
  });
});
